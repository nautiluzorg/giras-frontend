import { useEffect, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  LinearProgress,
  MenuItem,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import StopCircleOutlinedIcon from '@mui/icons-material/StopCircleOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';
import { ADMIN_ROLES } from '@/core/auth/auth.types';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';

import {
  extendOrgAttemptTime,
  forceSubmitOrgAttempt,
  getOrgSessionMonitor,
  listOrgClasses,
} from '../api/organizationApi';
import { useOrganizationDetail } from '../hooks/useOrganizations';
import { useOrgContextStore } from '../stores/orgContextStore';
import {
  hasOrgRole,
  ORG_STAFF_ROLES,
  PROCTOR_MONITOR_STATUS_OPTIONS,
  type ProctorMonitorStatus,
  type SessionMonitorParticipant,
} from '../types/organization.types';
import {
  formatRemainingSeconds,
  getMonitorStatusMeta,
  getSessionTypeColor,
} from '../utils/orgHelpers';

export default function OrgProctorMonitorPage() {
  const params = useParams();
  const queryClient = useQueryClient();
  const orgId = Number(params.orgId);
  const sessionId = Number(params.sessionId);
  const validOrgId = Number.isInteger(orgId) && orgId > 0 ? orgId : null;
  const validSessionId = Number.isInteger(sessionId) && sessionId > 0 ? sessionId : null;
  const setActiveOrgId = useOrgContextStore((state) => state.setActiveOrgId);
  const user = useAuthStore((state) => state.user);
  const isPlatformAdmin = userHasAnyRole(user, ADMIN_ROLES);
  const orgQuery = useOrganizationDetail(validOrgId);
  const isStaff = hasOrgRole(orgQuery.data?.my_role ?? null, ORG_STAFF_ROLES, isPlatformAdmin);

  const [autoRefresh, setAutoRefresh] = useState(true);
  const [classFilter, setClassFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProctorMonitorStatus | ''>('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());

  const [extendTarget, setExtendTarget] = useState<SessionMonitorParticipant | null>(null);
  const [extendMinutes, setExtendMinutes] = useState('15');
  const [extendReason, setExtendReason] = useState('');
  const [allowReopen, setAllowReopen] = useState(false);

  const [forceTarget, setForceTarget] = useState<SessionMonitorParticipant | null>(null);
  const [forceReason, setForceReason] = useState('');

  const [actionFeedback, setActionFeedback] = useState<{
    severity: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (validOrgId) {
      setActiveOrgId(validOrgId);
    }
  }, [setActiveOrgId, validOrgId]);

  const classesQuery = useQuery({
    queryKey: ['org-classes-options', validOrgId],
    queryFn: () => listOrgClasses(validOrgId as number, { page: 1, page_size: 100 }),
    enabled: Boolean(validOrgId) && isStaff,
    staleTime: 60_000,
  });

  const monitorQuery = useQuery({
    queryKey: [
      'org-session-monitor',
      validOrgId,
      validSessionId,
      classFilter,
      statusFilter,
      debouncedSearch,
    ],
    queryFn: () =>
      getOrgSessionMonitor(validOrgId as number, validSessionId as number, {
        class_group_id: classFilter ? Number(classFilter) : undefined,
        monitor_status: statusFilter || undefined,
        search: debouncedSearch || undefined,
      }),
    enabled: Boolean(validOrgId && validSessionId) && isStaff,
    refetchInterval: autoRefresh && isStaff ? 10_000 : false,
  });

  const extendMutation = useMutation({
    mutationFn: () =>
      extendOrgAttemptTime(validOrgId as number, extendTarget!.attempt_id as number, {
        minutes: Math.max(1, Number(extendMinutes) || 15),
        reason: extendReason.trim(),
        allow_reopen_expired: allowReopen,
      }),
    onSuccess: () => {
      setActionFeedback({
        severity: 'success',
        text: `Waktu pengerjaan untuk ${extendTarget?.full_name} berhasil diperpanjang +${extendMinutes} menit.`,
      });
      setExtendTarget(null);
      setExtendReason('');
      setAllowReopen(false);
      void queryClient.invalidateQueries({
        queryKey: ['org-session-monitor', validOrgId, validSessionId],
      });
    },
    onError: (err) => {
      setActionFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal memperpanjang waktu peserta.') ?? 'Aksi gagal.',
      });
    },
  });

  const forceSubmitMutation = useMutation({
    mutationFn: () =>
      forceSubmitOrgAttempt(validOrgId as number, forceTarget!.attempt_id as number, {
        reason: forceReason.trim(),
      }),
    onSuccess: () => {
      setActionFeedback({
        severity: 'success',
        text: `Attempt peserta ${forceTarget?.full_name} berhasil diakhiri secara paksa dan dinilai.`,
      });
      setForceTarget(null);
      setForceReason('');
      void queryClient.invalidateQueries({
        queryKey: ['org-session-monitor', validOrgId, validSessionId],
      });
    },
    onError: (err) => {
      setActionFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal memaksa selesai attempt peserta.') ?? 'Aksi gagal.',
      });
    },
  });

  if (!validOrgId || !validSessionId) {
    return (
      <Alert severity="error" sx={{ borderRadius: 3 }}>
        Parameter organisasi atau sesi tidak valid.
      </Alert>
    );
  }

  if (orgQuery.isLoading || (isStaff && monitorQuery.isLoading)) {
    return <LoadingState message="Menghubungkan ke Konsol Pengawas Ujian..." />;
  }

  if (orgQuery.isError) {
    return (
      <ErrorState
        message={
          getApiErrorMessage(orgQuery.error, 'Gagal memuat informasi organisasi.') ??
          'Gagal memuat organisasi.'
        }
      />
    );
  }

  if (!isStaff) {
    return (
      <Alert severity="warning" sx={{ borderRadius: 3 }}>
        Akses dibatasi. Halaman pengawasan sesi hanya tersedia untuk staf atau pengawas institusi.
      </Alert>
    );
  }

  if (monitorQuery.isError || !monitorQuery.data) {
    return (
      <ErrorState
        message={
          getApiErrorMessage(
            monitorQuery.error,
            'Gagal memuat data live monitor sesi. Pastikan Anda adalah staf / pengawas institusi.',
          ) ?? 'Gagal memuat monitor.'
        }
      />
    );
  }

  const { summary, participants } = monitorQuery.data;
  const classes = classesQuery.data?.results ?? [];

  const summaryCards = [
    { label: 'Total Eligible', value: summary.total_eligible, color: '#0f172a' },
    { label: 'Sedang Mengerjakan', value: summary.in_progress_count, color: '#1d4ed8' },
    { label: 'Sudah Selesai', value: summary.submitted_count, color: '#15803d' },
    { label: 'Belum Mulai', value: summary.not_started_count, color: '#475569' },
    { label: 'Stalled / Putus Sinyal', value: summary.stalled_count, color: '#b45309' },
    { label: 'Alert Pelanggaran', value: summary.violation_alert_count, color: '#b91c1c' },
  ];

  return (
    <Box sx={{ pb: 6 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-start' }, gap: 2 }}
      >
        <Box>
          <PageHeader
            title={`Live Proctor Console — ${summary.session_title}`}
            description={`Kode Sesi: ${summary.session_code} • Status: ${summary.session_status}`}
          />
          <Stack direction="row" spacing={1} sx={{ mt: -2, mb: 2 }}>
            <Chip
              size="small"
              color={getSessionTypeColor(summary.session_type)}
              label={summary.session_type}
            />
            <Chip
              size="small"
              color={summary.session_status === 'OPEN' ? 'success' : 'default'}
              label={summary.session_status}
            />
          </Stack>
        </Box>

        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexShrink: 0 }}>
          <FormControlLabel
            control={
              <Switch
                size="small"
                checked={autoRefresh}
                onChange={(event) => setAutoRefresh(event.target.checked)}
              />
            }
            label={<Typography variant="caption">Auto-refresh 10d</Typography>}
          />
          <Button
            size="small"
            variant="outlined"
            startIcon={<RefreshOutlinedIcon />}
            onClick={() => void monitorQuery.refetch()}
          >
            Muat Ulang
          </Button>
          <Button
            size="small"
            variant="outlined"
            component={RouterLink}
            to={`/org/${validOrgId}/exams`}
            startIcon={<ArrowBackOutlinedIcon />}
          >
            Daftar Ujian
          </Button>
        </Stack>
      </Stack>

      {actionFeedback && (
        <Alert
          severity={actionFeedback.severity}
          onClose={() => setActionFeedback(null)}
          sx={{ mb: 2.5, borderRadius: 3 }}
        >
          {actionFeedback.text}
        </Alert>
      )}

      {/* Live Summary KPI Strip */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {summaryCards.map((card) => (
          <Grid key={card.label} size={{ xs: 6, sm: 4, lg: 2 }}>
            <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                  {card.label}
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 900, color: card.color, mt: 0.5 }}>
                  {card.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Filters */}
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ mb: 2 }}>
        <TextField
          size="small"
          placeholder="Cari nama, username, atau NIS peserta..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          sx={{ minWidth: 260 }}
        />
        <TextField
          select
          size="small"
          label="Filter Status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as ProctorMonitorStatus | '')}
          sx={{ minWidth: 190 }}
        >
          <MenuItem value="">Semua Status</MenuItem>
          {PROCTOR_MONITOR_STATUS_OPTIONS.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size="small"
          label="Filter Kelas"
          value={classFilter}
          onChange={(event) => setClassFilter(event.target.value)}
          sx={{ minWidth: 190 }}
        >
          <MenuItem value="">Semua Kelas</MenuItem>
          {classes.map((cls) => (
            <MenuItem key={cls.id} value={String(cls.id)}>
              {cls.code} &mdash; {cls.name}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {/* Participants Live Table */}
      <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Peserta</TableCell>
                <TableCell>Kelas</TableCell>
                <TableCell>Status</TableCell>
                <TableCell sx={{ minWidth: 150 }}>Progres Jawaban</TableCell>
                <TableCell>Sisa Waktu</TableCell>
                <TableCell>Koneksi / Heartbeat</TableCell>
                <TableCell align="center">Pelanggaran</TableCell>
                <TableCell align="right">Kontrol Insiden</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {participants.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="text.secondary">
                      Tidak ada peserta sesuai filter pada sesi ini.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                participants.map((p) => {
                  const statusMeta = getMonitorStatusMeta(p.monitor_status);
                  const canExtend =
                    Boolean(p.attempt_id) &&
                    (p.monitor_status === 'IN_PROGRESS' || p.monitor_status === 'EXPIRED');
                  const canForceSubmit =
                    Boolean(p.attempt_id) && p.monitor_status === 'IN_PROGRESS';

                  return (
                    <TableRow key={p.participant_id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {p.full_name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          @{p.username}
                          {p.member_code ? ` • ${p.member_code}` : ''}
                        </Typography>
                      </TableCell>
                      <TableCell>{p.class_group_name || '-'}</TableCell>
                      <TableCell>
                        <Chip size="small" color={statusMeta.color} label={statusMeta.label} />
                        {p.score_percentage && (
                          <Typography variant="caption" sx={{ display: 'block', mt: 0.25, fontWeight: 700 }}>
                            Skor: {p.score_percentage}%
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" sx={{ fontWeight: 700 }}>
                          {p.answered_count} / {p.total_questions} ({p.progress_percent.toFixed(0)}%)
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={Math.min(100, p.progress_percent)}
                          sx={{ mt: 0.5, height: 6, borderRadius: 99 }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
                          {formatRemainingSeconds(p.remaining_seconds)}
                        </Typography>
                        {p.extra_time_minutes > 0 && (
                          <Chip
                            size="small"
                            color="info"
                            label={`+${p.extra_time_minutes} mnt`}
                            sx={{ height: 18, fontSize: 10, mt: 0.25 }}
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        {p.is_stalled ? (
                          <Chip
                            size="small"
                            color="warning"
                            icon={<WarningAmberOutlinedIcon />}
                            label="Stalled"
                          />
                        ) : p.last_activity_at ? (
                          <Typography variant="caption" color="text.secondary">
                            {new Date(p.last_activity_at).toLocaleTimeString('id-ID')}
                          </Typography>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          color={p.violation_count > 0 ? 'error' : 'default'}
                          variant={p.violation_count > 0 ? 'filled' : 'outlined'}
                          label={p.violation_count}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.75} sx={{ justifyContent: 'flex-end' }}>
                          {canExtend && (
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<AccessTimeOutlinedIcon />}
                              onClick={() => {
                                setExtendTarget(p);
                                setExtendMinutes('15');
                                setExtendReason('');
                                setAllowReopen(p.monitor_status === 'EXPIRED');
                              }}
                            >
                              +Waktu
                            </Button>
                          )}
                          {canForceSubmit && (
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              startIcon={<StopCircleOutlinedIcon />}
                              onClick={() => {
                                setForceTarget(p);
                                setForceReason('');
                              }}
                            >
                              Paksa Selesai
                            </Button>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </Box>
      </Card>

      {/* Extend Time Dialog */}
      <Dialog
        open={Boolean(extendTarget)}
        onClose={() => !extendMutation.isPending && setExtendTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Perpanjang Waktu Peserta</DialogTitle>
        <DialogContent dividers>
          <Stack sx={{ gap: 2, pt: 0.5 }}>
            <Typography variant="body2">
              Peserta: <strong>{extendTarget?.full_name}</strong> (@{extendTarget?.username})
            </Typography>
            <TextField
              required
              type="number"
              label="Tambahan Waktu (1–180 Menit)"
              value={extendMinutes}
              onChange={(event) => setExtendMinutes(event.target.value)}
            />
            <TextField
              required
              multiline
              minRows={2}
              label="Alasan Perpanjangan (Dicatat di Audit Log)"
              placeholder="mis. Gangguan koneksi internet lab komputer selama 10 menit"
              helperText="Minimal 5 karakter"
              value={extendReason}
              onChange={(event) => setExtendReason(event.target.value)}
            />
            {extendTarget?.monitor_status === 'EXPIRED' && (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={allowReopen}
                    onChange={(event) => setAllowReopen(event.target.checked)}
                  />
                }
                label="Buka kembali attempt yang sudah kedaluwarsa (allow_reopen_expired)"
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setExtendTarget(null)} disabled={extendMutation.isPending}>
            Batal
          </Button>
          <Button
            variant="contained"
            disabled={extendReason.trim().length < 5 || extendMutation.isPending}
            onClick={() => extendMutation.mutate()}
          >
            {extendMutation.isPending ? 'Memproses...' : 'Perpanjang Waktu'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Force Submit Dialog */}
      <Dialog
        open={Boolean(forceTarget)}
        onClose={() => !forceSubmitMutation.isPending && setForceTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800, color: '#991b1b' }}>
          Konfirmasi Paksa Selesai Ujian
        </DialogTitle>
        <DialogContent dividers>
          <Stack sx={{ gap: 2, pt: 0.5 }}>
            <Alert severity="warning">
              Attempt milik <strong>{forceTarget?.full_name}</strong> akan segera ditutup dan
              dihitung nilainya berdasarkan jawaban yang sudah tersimpan. Tindakan ini dicatat di
              Audit Log.
            </Alert>
            <TextField
              required
              multiline
              minRows={2}
              label="Alasan Pengawas (Wajib, min. 5 karakter)"
              placeholder="mis. Peserta meninggalkan ruang ujian lebih awal atas izin pengawas"
              value={forceReason}
              onChange={(event) => setForceReason(event.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setForceTarget(null)} disabled={forceSubmitMutation.isPending}>
            Batal
          </Button>
          <Button
            variant="contained"
            color="error"
            disabled={forceReason.trim().length < 5 || forceSubmitMutation.isPending}
            onClick={() => forceSubmitMutation.mutate()}
          >
            {forceSubmitMutation.isPending ? 'Memproses...' : 'Ya, Paksa Selesai'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
