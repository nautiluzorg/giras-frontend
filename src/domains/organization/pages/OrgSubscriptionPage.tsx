import { useEffect } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  LinearProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import LibraryBooksOutlinedIcon from '@mui/icons-material/LibraryBooksOutlined';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';
import { ADMIN_ROLES } from '@/core/auth/auth.types';

import {
  getOrgSubscriptionStatus,
  listPublicSubscriptionPlans,
} from '../api/organizationApi';
import { useOrganizationDetail } from '../hooks/useOrganizations';
import { useOrgContextStore } from '../stores/orgContextStore';
import { hasOrgRole, ORG_STAFF_ROLES } from '../types/organization.types';
import type { SubscriptionStatus } from '../types/organization.types';
import { computeQuotaMetric, formatIdrCurrency } from '../utils/orgHelpers';

function statusChipColor(
  status: SubscriptionStatus,
): 'success' | 'info' | 'warning' | 'error' | 'default' {
  switch (status) {
    case 'ACTIVE':
      return 'success';
    case 'TRIAL':
      return 'info';
    case 'PAST_DUE':
      return 'warning';
    case 'EXPIRED':
    case 'CANCELLED':
      return 'error';
    default:
      return 'default';
  }
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return 'Tanpa batas waktu';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function OrgSubscriptionPage() {
  const params = useParams();
  const orgId = Number(params.orgId);
  const validOrgId = Number.isInteger(orgId) && orgId > 0 ? orgId : null;
  const setActiveOrgId = useOrgContextStore((state) => state.setActiveOrgId);
  const user = useAuthStore((state) => state.user);
  const isPlatformAdmin = userHasAnyRole(user, ADMIN_ROLES);

  useEffect(() => {
    if (validOrgId) {
      setActiveOrgId(validOrgId);
    }
  }, [setActiveOrgId, validOrgId]);

  const orgQuery = useOrganizationDetail(validOrgId);
  const isStaff = hasOrgRole(orgQuery.data?.my_role ?? null, ORG_STAFF_ROLES, isPlatformAdmin);
  const subQuery = useQuery({
    queryKey: ['org-subscription-status', validOrgId],
    queryFn: () => getOrgSubscriptionStatus(validOrgId as number),
    enabled: Boolean(validOrgId) && isStaff,
  });
  const plansQuery = useQuery({
    queryKey: ['public-subscription-plans'],
    queryFn: listPublicSubscriptionPlans,
    staleTime: 5 * 60_000,
  });

  if (!validOrgId) {
    return (
      <Alert severity="error" sx={{ borderRadius: 3 }}>
        ID organisasi pada URL tidak valid.
      </Alert>
    );
  }

  if (orgQuery.isLoading || (isStaff && subQuery.isLoading)) {
    return <LoadingState message="Memuat status langganan & kuota institusi..." />;
  }

  if (orgQuery.isError) {
    return (
      <ErrorState
        message={
          getApiErrorMessage(orgQuery.error, 'Tidak dapat memuat informasi organisasi.') ??
          'Gagal memuat organisasi.'
        }
      />
    );
  }

  if (!isStaff) {
    return (
      <Alert severity="warning" sx={{ borderRadius: 3 }}>
        Akses dibatasi. Status langganan &amp; kuota institusi hanya dapat dilihat oleh staf
        institusi.
      </Alert>
    );
  }

  if (subQuery.isError || !subQuery.data) {
    const err = subQuery.error ?? orgQuery.error;
    return (
      <ErrorState
        message={
          getApiErrorMessage(
            err,
            'Tidak dapat memuat status langganan institusi. Pastikan akun Anda berstatus staf institusi.',
          ) ?? 'Gagal memuat data langganan.'
        }
      />
    );
  }

  const org = orgQuery.data;
  const { active_subscription: activeSub, quota_status: quota, history } = subQuery.data;
  const participantMetric = computeQuotaMetric(
    quota.active_participants_used,
    quota.max_active_participants,
  );
  const staffMetric = computeQuotaMetric(quota.active_staff_used, quota.max_staff_admins);
  const examMetric = computeQuotaMetric(quota.exams_used, quota.max_exams);

  const quotaCards = [
    {
      title: 'Peserta / Siswa Aktif',
      metric: participantMetric,
      helper: participantMetric.isUnlimited
        ? 'Kuota peserta tidak dibatasi pada paket saat ini.'
        : `Utilisasi kursi peserta: ${quota.seat_utilization_percentage.toFixed(1)}%`,
    },
    {
      title: 'Staf, Guru, Pengawas & Admin',
      metric: staffMetric,
      helper: staffMetric.isUnlimited
        ? 'Kuota staf & admin tidak dibatasi.'
        : `Terpakai ${staffMetric.percent}% dari batas staf paket.`,
    },
    {
      title: 'Ujian Internal Aktif',
      metric: examMetric,
      helper: examMetric.isUnlimited
        ? 'Jumlah ujian organisasi tidak dibatasi.'
        : `Terpakai ${examMetric.percent}% dari kuota ujian.`,
    },
  ];

  return (
    <Box sx={{ pb: 6 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-start' }, gap: 2 }}
      >
        <PageHeader
          title={`Langganan & Kuota — ${org?.name ?? `Institusi #${validOrgId}`}`}
          description="Pantau status lisensi B2B, utilisasi kursi peserta/staf/ujian, hak akses bank soal global, dan riwayat langganan institusi."
        />
        <Button
          component={RouterLink}
          to={`/org/${validOrgId}/manage`}
          variant="outlined"
          startIcon={<ApartmentOutlinedIcon />}
          sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
        >
          Kelola Institusi
        </Button>
      </Stack>

      <Stack sx={{ gap: 2.5, mt: 3 }}>
        {quota.has_expired_subscription && !quota.has_active_subscription && (
          <Alert severity="error" icon={<WarningAmberOutlinedIcon />} sx={{ borderRadius: 3 }}>
            <strong>Langganan Institusi Kedaluwarsa:</strong> Masa berlaku langganan sebelumnya
            telah berakhir. Penambahan anggota baru dan pembuatan ujian dibatasi hingga paket
            diperpanjang oleh Admin Platform GIRAS.
          </Alert>
        )}

        {quota.warning_threshold_reached && (
          <Alert severity="warning" icon={<WarningAmberOutlinedIcon />} sx={{ borderRadius: 3 }}>
            <strong>Peringatan Kapasitas Kursi (&ge; 80%):</strong> Utilisasi peserta aktif saat ini
            mencapai <strong>{quota.seat_utilization_percentage.toFixed(1)}%</strong> (
            {participantMetric.label}). Pertimbangkan peningkatan paket sebelum sesi ujian besar.
          </Alert>
        )}

        {/* Active Plan Summary */}
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
          <CardContent sx={{ p: 3 }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              sx={{ justifyContent: 'space-between', alignItems: { md: 'center' }, gap: 2 }}
            >
              <Box>
                <Stack direction="row" sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#0b1c30' }}>
                    {activeSub
                      ? `${activeSub.plan_detail.name} (${activeSub.plan_detail.code})`
                      : 'Belum Ada Langganan B2B Aktif'}
                  </Typography>
                  {activeSub ? (
                    <Chip
                      size="small"
                      label={activeSub.status_label}
                      color={statusChipColor(activeSub.status)}
                      sx={{ fontWeight: 700 }}
                    />
                  ) : (
                    <Chip size="small" label="Mode Default / Tanpa Plan" variant="outlined" />
                  )}
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                  {activeSub ? (
                    <>
                      Siklus: <strong>{activeSub.plan_detail.billing_cycle_label}</strong> &bull;
                      Berlaku: <strong>{formatDateTime(activeSub.starts_at)}</strong> s.d.{' '}
                      <strong>{formatDateTime(activeSub.ends_at)}</strong>
                      {activeSub.notes ? ` • Catatan: ${activeSub.notes}` : ''}
                    </>
                  ) : (
                    'Institusi belum terhubung ke record langganan aktif. Hubungi Admin Platform GIRAS untuk mengaktifkan paket lisensi.'
                  )}
                </Typography>
              </Box>

              <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
                <Chip
                  icon={<LibraryBooksOutlinedIcon />}
                  color={quota.can_use_platform_bank ? 'success' : 'default'}
                  variant={quota.can_use_platform_bank ? 'filled' : 'outlined'}
                  label={
                    quota.can_use_platform_bank
                      ? 'Bank Soal Global: Aktif (Read-Only)'
                      : 'Bank Soal Global: Tidak Aktif'
                  }
                  sx={{ fontWeight: 700 }}
                />
                <Chip
                  icon={<StorageOutlinedIcon />}
                  variant="outlined"
                  label={
                    quota.storage_quota_mb > 0
                      ? `Storage: ${quota.storage_quota_mb} MB`
                      : 'Storage: Tidak dibatasi'
                  }
                />
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        {/* Quota Progress Cards */}
        <Grid container spacing={2.5}>
          {quotaCards.map((item) => (
            <Grid key={item.title} size={{ xs: 12, md: 4 }}>
              <Card elevation={0} sx={{ height: '100%', borderRadius: 3, border: '1px solid #e5eeff' }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700 }}>
                    {item.title}
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 900, color: '#0b1c30', mt: 0.75 }}>
                    {item.metric.label}
                  </Typography>
                  {!item.metric.isUnlimited && (
                    <LinearProgress
                      variant="determinate"
                      value={item.metric.percent}
                      color={
                        item.metric.isExceeded
                          ? 'error'
                          : item.metric.isWarning
                            ? 'warning'
                            : 'primary'
                      }
                      sx={{ mt: 1.5, height: 8, borderRadius: 99 }}
                    />
                  )}
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                    {item.helper}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Subscription History */}
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0b1c30', mb: 1.5 }}>
              Riwayat Langganan Institusi
            </Typography>
            {history.length === 0 ? (
              <Alert severity="info">Belum ada riwayat langganan tercatat untuk institusi ini.</Alert>
            ) : (
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Paket</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Periode</TableCell>
                      <TableCell>Kuota Efektif (Peserta / Staf / Ujian)</TableCell>
                      <TableCell>Catatan</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {history.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell sx={{ fontWeight: 700 }}>
                          {row.plan_detail.name}{' '}
                          <Typography component="span" variant="caption" color="text.secondary">
                            ({row.plan_detail.code})
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={row.status_label}
                            color={statusChipColor(row.status)}
                          />
                        </TableCell>
                        <TableCell>
                          {formatDateTime(row.starts_at)} &mdash; {formatDateTime(row.ends_at)}
                        </TableCell>
                        <TableCell>
                          {row.effective_max_participants || '∞'} /{' '}
                          {row.effective_max_staff || '∞'} / {row.effective_max_exams || '∞'}
                        </TableCell>
                        <TableCell>{row.notes || '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Public B2B Plans Catalog Reference */}
        {(plansQuery.data?.length ?? 0) > 0 && (
          <Box>
            <Divider sx={{ my: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0b1c30', mt: 2, mb: 1.5 }}>
              Pilihan Paket Langganan Institusi GIRAS
            </Typography>
            <Grid container spacing={2}>
              {(plansQuery.data ?? []).map((plan) => (
                <Grid key={plan.id} size={{ xs: 12, sm: 6, lg: 4 }}>
                  <Card
                    elevation={0}
                    sx={{
                      height: '100%',
                      borderRadius: 3,
                      border: '1px solid',
                      borderColor:
                        activeSub?.plan === plan.id ? '#1d4ed8' : '#e5eeff',
                    }}
                  >
                    <CardContent sx={{ p: 2.5 }}>
                      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                          {plan.name}
                        </Typography>
                        {activeSub?.plan === plan.id && (
                          <Chip
                            size="small"
                            color="primary"
                            icon={<CheckCircleOutlineOutlinedIcon />}
                            label="Paket Aktif"
                          />
                        )}
                      </Stack>
                      <Typography variant="h6" sx={{ fontWeight: 900, color: '#1d4ed8', mt: 0.75 }}>
                        {formatIdrCurrency(plan.price_idr)}
                        <Typography component="span" variant="caption" color="text.secondary">
                          {' '}
                          / {plan.billing_cycle_label}
                        </Typography>
                      </Typography>
                      {plan.description && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                          {plan.description}
                        </Typography>
                      )}
                      <Stack sx={{ gap: 0.5, mt: 1.5 }}>
                        <Typography variant="caption">
                          &bull; Peserta aktif:{' '}
                          <strong>
                            {plan.max_active_participants > 0
                              ? plan.max_active_participants.toLocaleString('id-ID')
                              : 'Tidak dibatasi'}
                          </strong>
                        </Typography>
                        <Typography variant="caption">
                          &bull; Staf &amp; Admin:{' '}
                          <strong>
                            {plan.max_staff_admins > 0
                              ? plan.max_staff_admins.toLocaleString('id-ID')
                              : 'Tidak dibatasi'}
                          </strong>
                        </Typography>
                        <Typography variant="caption">
                          &bull; Ujian aktif:{' '}
                          <strong>
                            {plan.max_exams > 0 ? plan.max_exams.toLocaleString('id-ID') : 'Tidak dibatasi'}
                          </strong>
                        </Typography>
                        <Typography variant="caption">
                          &bull; Bank Soal Global:{' '}
                          <strong>{plan.can_use_platform_bank ? 'Termasuk (Read-Only)' : 'Tidak termasuk'}</strong>
                        </Typography>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </Stack>
    </Box>
  );
}
