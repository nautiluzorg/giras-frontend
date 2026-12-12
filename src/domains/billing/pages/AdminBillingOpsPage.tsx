import { useState, type FormEvent } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Grid,
  MenuItem,
  Stack,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';
import { useExams } from '@/domains/assessment/exam/hooks/useExams';

import {
  createAdminPackage,
  generateAdminVoucherBatch,
  getAdminAnalytics,
  listAdminPackages,
  listAdminVouchers,
  updateAdminPackage,
} from '../api/billingApi';
import {
  formatRupiah,
  type AdminVoucherRecord,
  type VoucherDiscountType,
} from '../types/billing.types';

function exportVouchersToCsv(vouchers: AdminVoucherRecord[], filename = 'batch_kode_voucher_giras.csv') {
  const header = ['Kode Voucher', 'Tipe', 'Nilai', 'Paket', 'Maks Pakai', 'Terpakai', 'Keterangan'];
  const rows = vouchers.map((v) => [
    v.code,
    v.discount_type,
    String(v.discount_value),
    v.package_title,
    String(v.max_uses),
    String(v.used_count),
    v.description,
  ]);
  const csv =
    '\ufeff' +
    [header, ...rows]
      .map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

export default function AdminBillingOpsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState(0);
  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; text: string } | null>(
    null,
  );

  // Create Package Modal state
  const [pkgOpen, setPkgOpen] = useState(false);
  const [pkgCode, setPkgCode] = useState('');
  const [pkgTitle, setPkgTitle] = useState('');
  const [pkgSubtitle, setPkgSubtitle] = useState('');
  const [pkgBadge, setPkgBadge] = useState('');
  const [pkgPrice, setPkgPrice] = useState(49000);
  const [pkgDuration, setPkgDuration] = useState(180);
  const [pkgExamIds, setPkgExamIds] = useState<number[]>([]);

  // Batch Voucher Modal state
  const [batchOpen, setBatchOpen] = useState(false);
  const [batchPrefix, setBatchPrefix] = useState('SEKOLAH2026');
  const [batchQty, setBatchQty] = useState(10);
  const [batchType, setBatchType] = useState<VoucherDiscountType>('FREE_ACCESS');
  const [batchValue, setBatchValue] = useState(100);
  const [batchPackageId, setBatchPackageId] = useState<string>('');
  const [batchMaxUses, setBatchMaxUses] = useState(1);
  const [batchDesc, setBatchDesc] = useState('');
  const [lastBatchResult, setLastBatchResult] = useState<AdminVoucherRecord[] | null>(null);

  // Server-side pagination state for Packages & Vouchers tables
  const [pkgPage, setPkgPage] = useState(1);
  const [pkgPageSize, setPkgPageSize] = useState(10);
  const [pkgSearch, setPkgSearch] = useState('');
  const debouncedPkgSearch = useDebouncedValue(pkgSearch.trim());

  const [voucherPage, setVoucherPage] = useState(1);
  const [voucherPageSize, setVoucherPageSize] = useState(10);
  const [voucherSearch, setVoucherSearch] = useState('');
  const debouncedVoucherSearch = useDebouncedValue(voucherSearch.trim());

  const analyticsQuery = useQuery({
    queryKey: ['billing-admin-analytics'],
    queryFn: getAdminAnalytics,
  });
  const packagesQuery = useQuery({
    queryKey: ['billing-admin-packages', pkgPage, pkgPageSize, debouncedPkgSearch],
    queryFn: () =>
      listAdminPackages({
        page: pkgPage,
        page_size: pkgPageSize,
        search: debouncedPkgSearch || undefined,
      }),
    placeholderData: keepPreviousData,
  });
  const packageDropdownQuery = useQuery({
    queryKey: ['billing-admin-packages', 'dropdown'],
    queryFn: () => listAdminPackages({ page: 1, page_size: 100 }),
    enabled: batchOpen,
  });
  const vouchersQuery = useQuery({
    queryKey: ['billing-admin-vouchers', voucherPage, voucherPageSize, debouncedVoucherSearch],
    queryFn: () =>
      listAdminVouchers({
        page: voucherPage,
        page_size: voucherPageSize,
        search: debouncedVoucherSearch || undefined,
      }),
    placeholderData: keepPreviousData,
  });
  const examsQuery = useExams();

  const packageRows = packagesQuery.data?.results ?? [];
  const totalPackages = packagesQuery.data?.count ?? 0;
  const voucherRows = vouchersQuery.data?.results ?? [];
  const totalVouchers = vouchersQuery.data?.count ?? 0;
  const packageOptions = packageDropdownQuery.data?.results ?? packageRows;

  const createPkgMutation = useMutation({
    mutationFn: createAdminPackage,
    onSuccess: (created) => {
      setPkgOpen(false);
      setPkgCode('');
      setPkgTitle('');
      setPkgSubtitle('');
      setPkgBadge('');
      setPkgExamIds([]);
      setFeedback({ severity: 'success', text: `Paket "${created.title}" berhasil dibuat.` });
      queryClient.invalidateQueries({ queryKey: ['billing-admin-packages'] });
      queryClient.invalidateQueries({ queryKey: ['billing-packages'] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal membuat paket tryout.') ?? 'Gagal membuat paket.',
      });
    },
  });

  const togglePkgMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) =>
      updateAdminPackage(id, { is_active }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing-admin-packages'] });
      queryClient.invalidateQueries({ queryKey: ['billing-packages'] });
    },
  });

  const batchVoucherMutation = useMutation({
    mutationFn: generateAdminVoucherBatch,
    onSuccess: (res) => {
      setLastBatchResult(res.vouchers);
      setFeedback({
        severity: 'success',
        text: `${res.created_count} kode voucher unik berhasil dibuat! Anda bisa langsung ekspor ke CSV.`,
      });
      queryClient.invalidateQueries({ queryKey: ['billing-admin-vouchers'] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal membuat batch kode voucher.') ?? 'Gagal generate batch.',
      });
    },
  });

  const handleCreatePackageSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = pkgTitle.trim();
    const cleanCode = pkgCode.trim().toUpperCase();
    if (!cleanCode || !cleanTitle) return;
    const slug = cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 100);
    createPkgMutation.mutate({
      code: cleanCode,
      slug: `${slug}-${Date.now().toString().slice(-4)}`,
      title: cleanTitle,
      subtitle: pkgSubtitle.trim(),
      badge: pkgBadge.trim(),
      price_idr: pkgPrice,
      duration_days: pkgDuration,
      is_active: true,
      exam_ids: pkgExamIds,
    });
  };

  const handleBatchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    batchVoucherMutation.mutate({
      prefix: batchPrefix.trim(),
      quantity: batchQty,
      discount_type: batchType,
      discount_value: batchType === 'FREE_ACCESS' ? 100 : batchValue,
      package_id: batchPackageId ? Number(batchPackageId) : null,
      max_uses_per_code: batchMaxUses,
      description: batchDesc.trim(),
    });
  };

  const analytics = analyticsQuery.data;

  return (
    <Box sx={{ pb: 6 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 2 }}
      >
        <PageHeader
          title="Operasional Bisnis, Paket & Analytics (Admin)"
          description="Pantau pertumbuhan peserta & omzet, kelola paket tryout, dan cetak batch kode akses sekolah/bimbel tanpa perlu membuka Django Admin."
        />
        <Stack direction="row" sx={{ gap: 1.25, flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            startIcon={<ConfirmationNumberOutlinedIcon />}
            onClick={() => {
              setLastBatchResult(null);
              setBatchOpen(true);
            }}
          >
            Generate Batch Kode Sekolah
          </Button>
          <Button
            variant="contained"
            startIcon={<AddOutlinedIcon />}
            onClick={() => setPkgOpen(true)}
          >
            Buat Paket Baru
          </Button>
        </Stack>
      </Stack>

      {feedback && (
        <Alert severity={feedback.severity} sx={{ mb: 2.5 }} onClose={() => setFeedback(null)}>
          {feedback.text}
        </Alert>
      )}

      <Tabs value={tab} onChange={(_e, next) => setTab(next)} sx={{ mb: 3, borderBottom: '1px solid #e2e8f0' }}>
        <Tab icon={<InsightsOutlinedIcon />} iconPosition="start" label="Analytics Eksekutif" />
        <Tab icon={<Inventory2OutlinedIcon />} iconPosition="start" label="Manajemen Paket" />
        <Tab icon={<ConfirmationNumberOutlinedIcon />} iconPosition="start" label="Voucher & Kode B2B" />
      </Tabs>

      {/* TAB 0: Analytics */}
      {tab === 0 && (
        <>
          {analyticsQuery.isLoading ? (
            <LoadingState message="Memuat ringkasan analytics..." />
          ) : analyticsQuery.isError || !analytics ? (
            <ErrorState message="Gagal memuat data analytics admin." />
          ) : (
            <Stack sx={{ gap: 3 }}>
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                  <MetricCard
                    label="Total Omzet Lunas"
                    value={formatRupiah(analytics.revenue.total_revenue_idr)}
                    sub={`${analytics.revenue.paid_orders_count} order berbayar • ${analytics.revenue.pending_orders_count} menunggu`}
                    accent="#15803d"
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                  <MetricCard
                    label="Total Pengguna Aktif"
                    value={String(analytics.users.total_users)}
                    sub={`${analytics.users.participants_count} profil peserta • ${analytics.users.verified_emails_count} email terverifikasi`}
                    accent="#0037b0"
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                  <MetricCard
                    label="Pengerjaan Ujian"
                    value={String(analytics.assessments.total_attempts)}
                    sub={`${analytics.assessments.completed_attempts} selesai • rata-rata ${analytics.assessments.avg_percentage}%`}
                    accent="#7c3aed"
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                  <MetricCard
                    label="Integritas & Aktivasi Gratis"
                    value={`${analytics.assessments.flagged_attempts_count} flagged`}
                    sub={`${analytics.revenue.free_activations_count} klaim gratis/kode sekolah`}
                    accent={analytics.assessments.flagged_attempts_count > 0 ? '#b45309' : '#0284c7'}
                  />
                </Grid>
              </Grid>

              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.5 }}>
                        Sebaran Target Asesmen Peserta
                      </Typography>
                      {analytics.users.by_target_assessment.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                          Belum ada data profil target peserta.
                        </Typography>
                      ) : (
                        <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
                          {analytics.users.by_target_assessment.map((row) => (
                            <Chip
                              key={row.target}
                              label={`${row.target}: ${row.count}`}
                              color="primary"
                              variant="outlined"
                              sx={{ fontWeight: 700 }}
                            />
                          ))}
                        </Stack>
                      )}
                      <Divider sx={{ my: 2 }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.5 }}>
                        Top Provinsi Peserta
                      </Typography>
                      {analytics.users.top_provinces.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                          Belum ada peserta yang mengisi provinsi domisili.
                        </Typography>
                      ) : (
                        <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
                          {analytics.users.top_provinces.map((row) => (
                            <Chip
                              key={row.province}
                              size="small"
                              label={`${row.province} (${row.count})`}
                            />
                          ))}
                        </Stack>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.5 }}>
                        Tryout Terpopuler
                      </Typography>
                      <Box sx={{ overflowX: 'auto' }}>
                        <Table size="small" sx={{ minWidth: 360 }}>
                          <TableHead>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 800 }}>Ujian</TableCell>
                              <TableCell align="right" sx={{ fontWeight: 800 }}>
                                Attempt
                              </TableCell>
                              <TableCell align="right" sx={{ fontWeight: 800 }}>
                                Rata-rata
                              </TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {analytics.assessments.top_exams.map((row) => (
                              <TableRow key={row.exam_id}>
                                <TableCell>{row.title}</TableCell>
                                <TableCell align="right">{row.attempt_count}</TableCell>
                                <TableCell align="right">
                                  {row.avg_percentage !== null ? `${row.avg_percentage}%` : '-'}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Stack>
          )}
        </>
      )}

      {/* TAB 1: Package Management */}
      {tab === 1 && (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff', overflow: 'hidden' }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            sx={{ p: 2, gap: 1.5, justifyContent: 'space-between', alignItems: { sm: 'center' } }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
              Daftar Paket Tryout ({totalPackages})
            </Typography>
            <TextField
              size="small"
              placeholder="Cari kode, judul, atau slug paket..."
              value={pkgSearch}
              onChange={(e) => {
                setPkgSearch(e.target.value);
                setPkgPage(1);
              }}
              sx={{ minWidth: { sm: 280 } }}
            />
          </Stack>
          {packagesQuery.isLoading ? (
            <Box sx={{ p: 3 }}>
              <LoadingState message="Memuat paket tryout..." />
            </Box>
          ) : packagesQuery.isError ? (
            <Box sx={{ p: 2.5 }}>
              <Alert severity="error">Gagal memuat daftar paket tryout.</Alert>
            </Box>
          ) : packageRows.length === 0 ? (
            <Box sx={{ p: 2.5 }}>
              <Alert severity="info">Belum ada paket tryout sesuai filter pencarian.</Alert>
            </Box>
          ) : (
            <>
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#f8fafc' }}>
                      <TableCell sx={{ fontWeight: 800 }}>Kode &amp; Paket</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>
                        Harga
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>
                        Ujian
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>
                        Masa Aktif
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 800 }}>
                        Aktif
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {packageRows.map((pkg) => (
                      <TableRow key={pkg.id} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 800 }}>
                            {pkg.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {pkg.code} • /{pkg.slug}
                          </Typography>
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>
                          {formatRupiah(pkg.price_idr)}
                        </TableCell>
                        <TableCell align="right">{pkg.exam_count}</TableCell>
                        <TableCell align="right">
                          {pkg.duration_days > 0 ? `${pkg.duration_days} hari` : 'Selamanya'}
                        </TableCell>
                        <TableCell align="center">
                          <Switch
                            size="small"
                            checked={pkg.is_active ?? true}
                            onChange={(_e, checked) =>
                              togglePkgMutation.mutate({ id: pkg.id, is_active: checked })
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
              <ServerTablePagination
                count={totalPackages}
                page={pkgPage}
                pageSize={pkgPageSize}
                onPageChange={setPkgPage}
                onPageSizeChange={(nextSize) => {
                  setPkgPageSize(nextSize);
                  setPkgPage(1);
                }}
              />
            </>
          )}
        </Card>
      )}

      {/* TAB 2: Vouchers & B2B Codes */}
      {tab === 2 && (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff', overflow: 'hidden' }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            sx={{ p: 2, gap: 1.5, justifyContent: 'space-between', alignItems: { sm: 'center' } }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
              Daftar Voucher &amp; Kode Akses ({totalVouchers})
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1.25, alignItems: { sm: 'center' } }}>
              <TextField
                size="small"
                placeholder="Cari kode, keterangan, atau paket..."
                value={voucherSearch}
                onChange={(e) => {
                  setVoucherSearch(e.target.value);
                  setVoucherPage(1);
                }}
                sx={{ minWidth: { sm: 260 } }}
              />
              {voucherRows.length > 0 && (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<DownloadOutlinedIcon />}
                  onClick={() => exportVouchersToCsv(voucherRows)}
                >
                  Export Halaman Ini (CSV)
                </Button>
              )}
            </Stack>
          </Stack>
          {vouchersQuery.isLoading ? (
            <Box sx={{ p: 3 }}>
              <LoadingState message="Memuat daftar voucher..." />
            </Box>
          ) : vouchersQuery.isError ? (
            <Box sx={{ p: 2.5 }}>
              <Alert severity="error">Gagal memuat daftar voucher &amp; kode akses.</Alert>
            </Box>
          ) : voucherRows.length === 0 ? (
            <Box sx={{ p: 2.5 }}>
              <Alert severity="info">Belum ada voucher atau kode akses sesuai filter.</Alert>
            </Box>
          ) : (
            <>
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#f8fafc' }}>
                      <TableCell sx={{ fontWeight: 800 }}>Kode</TableCell>
                      <TableCell sx={{ fontWeight: 800 }}>Tipe</TableCell>
                      <TableCell sx={{ fontWeight: 800 }}>Paket</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>
                        Kuota
                      </TableCell>
                      <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {voucherRows.map((v) => (
                      <TableRow key={v.id} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 800, fontFamily: 'monospace' }}>
                            {v.code}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {v.description}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={
                              v.discount_type === 'FREE_ACCESS'
                                ? 'GRATIS 100%'
                                : v.discount_type === 'PERCENT'
                                  ? `${v.discount_value}%`
                                  : formatRupiah(v.discount_value)
                            }
                            color={v.discount_type === 'FREE_ACCESS' ? 'success' : 'primary'}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>{v.package_title}</TableCell>
                        <TableCell align="right">
                          {v.used_count} / {v.max_uses === 0 ? '∞' : v.max_uses}
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={v.is_active ? 'Aktif' : 'Nonaktif'}
                            color={v.is_active ? 'success' : 'default'}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
              <ServerTablePagination
                count={totalVouchers}
                page={voucherPage}
                pageSize={voucherPageSize}
                onPageChange={setVoucherPage}
                onPageSizeChange={(nextSize) => {
                  setVoucherPageSize(nextSize);
                  setVoucherPage(1);
                }}
              />
            </>
          )}
        </Card>
      )}

      {/* Create Package Dialog */}
      <Dialog open={pkgOpen} onClose={() => setPkgOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Buat Paket Tryout Baru</DialogTitle>
        <Box component="form" onSubmit={handleCreatePackageSubmit}>
          <DialogContent dividers>
            <Stack sx={{ gap: 2 }}>
              <TextField
                required
                size="small"
                label="Kode Paket (Unik)"
                placeholder="Contoh: PKG-KEDINASAN-2026"
                value={pkgCode}
                onChange={(e) => setPkgCode(e.target.value.toUpperCase())}
              />
              <TextField
                required
                size="small"
                label="Judul Paket"
                value={pkgTitle}
                onChange={(e) => setPkgTitle(e.target.value)}
              />
              <TextField
                size="small"
                label="Subjudul singkat"
                value={pkgSubtitle}
                onChange={(e) => setPkgSubtitle(e.target.value)}
              />
              <Stack direction="row" sx={{ gap: 1.5 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label="Harga (Rp, 0 = Gratis)"
                  value={pkgPrice}
                  onChange={(e) => setPkgPrice(Math.max(0, Number(e.target.value) || 0))}
                />
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label="Masa Aktif (hari, 0 = selamanya)"
                  value={pkgDuration}
                  onChange={(e) => setPkgDuration(Math.max(0, Number(e.target.value) || 0))}
                />
              </Stack>
              <TextField
                size="small"
                label="Badge (Opsional)"
                placeholder="BEST SELLER / PROMO"
                value={pkgBadge}
                onChange={(e) => setPkgBadge(e.target.value)}
              />
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary' }}>
                  PILIH UJIAN DALAM PAKET ({pkgExamIds.length} dipilih)
                </Typography>
                <Stack sx={{ maxHeight: 160, overflowY: 'auto', mt: 0.5 }}>
                  {(examsQuery.data ?? []).map((exam) => (
                    <FormControlLabel
                      key={exam.id}
                      control={
                        <Checkbox
                          size="small"
                          checked={pkgExamIds.includes(exam.id)}
                          onChange={() =>
                            setPkgExamIds((prev) =>
                              prev.includes(exam.id)
                                ? prev.filter((id) => id !== exam.id)
                                : [...prev, exam.id],
                            )
                          }
                        />
                      }
                      label={<Typography variant="body2">{exam.title}</Typography>}
                    />
                  ))}
                </Stack>
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setPkgOpen(false)}>Batal</Button>
            <Button type="submit" variant="contained" disabled={createPkgMutation.isPending}>
              {createPkgMutation.isPending ? 'Menyimpan...' : 'Simpan Paket'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Batch School Voucher Generator Dialog */}
      <Dialog open={batchOpen} onClose={() => setBatchOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Generate Batch Kode Akses Sekolah / Bimbel</DialogTitle>
        <Box component="form" onSubmit={handleBatchSubmit}>
          <DialogContent dividers>
            {lastBatchResult ? (
              <Stack sx={{ gap: 2 }}>
                <Alert severity="success">
                  Berhasil membuat <strong>{lastBatchResult.length}</strong> kode unik! Klik tombol
                  di bawah untuk mengunduh file CSV siap dibagikan ke siswa/mitra.
                </Alert>
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<DownloadOutlinedIcon />}
                  onClick={() =>
                    exportVouchersToCsv(lastBatchResult, `kode_${batchPrefix.toLowerCase()}.csv`)
                  }
                >
                  Unduh {lastBatchResult.length} Kode (CSV Excel)
                </Button>
              </Stack>
            ) : (
              <Stack sx={{ gap: 2 }}>
                <Stack direction="row" sx={{ gap: 1.5 }}>
                  <TextField
                    fullWidth
                    required
                    size="small"
                    label="Prefix Kode"
                    placeholder="SMAN3-UTBK"
                    value={batchPrefix}
                    onChange={(e) => setBatchPrefix(e.target.value.toUpperCase())}
                  />
                  <TextField
                    fullWidth
                    required
                    size="small"
                    type="number"
                    label="Jumlah Kode (1-500)"
                    value={batchQty}
                    onChange={(e) =>
                      setBatchQty(Math.max(1, Math.min(500, Number(e.target.value) || 1)))
                    }
                  />
                </Stack>
                <Stack direction="row" sx={{ gap: 1.5 }}>
                  <TextField
                    fullWidth
                    select
                    size="small"
                    label="Tipe Voucher"
                    value={batchType}
                    onChange={(e) => setBatchType(e.target.value as VoucherDiscountType)}
                  >
                    <MenuItem value="FREE_ACCESS">Akses Gratis 100% (Sekolah/Bimbel)</MenuItem>
                    <MenuItem value="PERCENT">Diskon Persen (%)</MenuItem>
                    <MenuItem value="FIXED_IDR">Potongan Nominal (Rp)</MenuItem>
                  </TextField>
                  {batchType !== 'FREE_ACCESS' && (
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      label={batchType === 'PERCENT' ? 'Diskon (%)' : 'Potongan (Rp)'}
                      value={batchValue}
                      onChange={(e) => setBatchValue(Math.max(1, Number(e.target.value) || 1))}
                    />
                  )}
                </Stack>
                <TextField
                  select
                  size="small"
                  label="Paket Tujuan"
                  value={batchPackageId}
                  onChange={(e) => setBatchPackageId(e.target.value)}
                >
                  <MenuItem value="">Semua Paket</MenuItem>
                  {packageOptions.map((pkg) => (
                    <MenuItem key={pkg.id} value={String(pkg.id)}>
                      {pkg.title}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  size="small"
                  type="number"
                  label="Batas pakai per kode (1 = 1 siswa per kode)"
                  value={batchMaxUses}
                  onChange={(e) => setBatchMaxUses(Math.max(0, Number(e.target.value) || 1))}
                />
                <TextField
                  size="small"
                  label="Keterangan batch"
                  placeholder="Contoh: Tryout Kelas XII SMAN 3 Bandung"
                  value={batchDesc}
                  onChange={(e) => setBatchDesc(e.target.value)}
                />
              </Stack>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setBatchOpen(false)}>Tutup</Button>
            {!lastBatchResult && (
              <Button
                type="submit"
                variant="contained"
                disabled={batchVoucherMutation.isPending}
                startIcon={
                  batchVoucherMutation.isPending ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : undefined
                }
              >
                {batchVoucherMutation.isPending ? 'Membuat...' : 'Generate Kode'}
              </Button>
            )}
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}

function MetricCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent: string;
}) {
  return (
    <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff', height: '100%' }}>
      <CardContent sx={{ p: 2.5 }}>
        <Typography
          variant="caption"
          sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase' }}
        >
          {label}
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 900, color: accent, mt: 0.75 }}>
          {value}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
          {sub}
        </Typography>
      </CardContent>
    </Card>
  );
}
