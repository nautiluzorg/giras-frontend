import { useMemo, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import { usePageMeta } from '@/components/ui/usePageMeta';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useAuthStore } from '@/core/auth/authStore';
import {
  createOrder,
  listPackages,
  redeemAccessCode,
  validateVoucher,
} from '@/domains/billing/api/billingApi';
import {
  formatRupiah,
  type OrderRecord,
  type TryoutPackage,
  type VoucherPreview,
} from '@/domains/billing/types/billing.types';

const CATEGORY_FILTERS = [
  { code: '', label: 'Semua Kategori' },
  { code: 'CPNS', label: 'CPNS' },
  { code: 'UTBK', label: 'UTBK-SNBT' },
  { code: 'KEDINASAN', label: 'Kedinasan' },
  { code: 'SMA', label: 'SMA' },
  { code: 'SMP', label: 'SMP' },
  { code: 'SD', label: 'SD' },
];

export default function ProductCatalogPage() {
  usePageMeta({
    title: 'Katalog Paket Tryout & Kode Akses',
    description:
      'Pilih paket tryout gratis & intensif CPNS, UTBK-SNBT, Kedinasan, SD, SMP, SMA atau klaim kode akses sekolah & bimbel mitra GIRAS.',
  });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isAuthenticated = Boolean(useAuthStore((state) => state.accessToken));

  const [search, setSearch] = useState('');
  const [categoryCode, setCategoryCode] = useState('');
  const [pricingFilter, setPricingFilter] = useState<'all' | 'free' | 'paid'>('all');

  // Checkout dialog state
  const [selectedPackage, setSelectedPackage] = useState<TryoutPackage | null>(null);
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherPreview, setVoucherPreview] = useState<VoucherPreview | null>(null);
  const [voucherError, setVoucherError] = useState('');
  const [createdOrder, setCreatedOrder] = useState<OrderRecord | null>(null);
  const [checkoutError, setCheckoutError] = useState('');

  // Redeem school/bimbel access code dialog state
  const [redeemOpen, setRedeemOpen] = useState(false);
  const [redeemCode, setRedeemCode] = useState('');
  const [redeemError, setRedeemError] = useState('');
  const [redeemedOrder, setRedeemedOrder] = useState<OrderRecord | null>(null);

  const packagesQuery = useQuery({
    queryKey: ['billing-packages'],
    queryFn: () => listPackages(),
  });

  const filteredPackages = useMemo(() => {
    const list = packagesQuery.data ?? [];
    const q = search.trim().toLowerCase();
    return list.filter((pkg) => {
      const matchCategory = !categoryCode || pkg.category_code.toUpperCase() === categoryCode;
      const matchPricing =
        pricingFilter === 'all' ||
        (pricingFilter === 'free' && pkg.is_free) ||
        (pricingFilter === 'paid' && !pkg.is_free);
      const matchSearch =
        !q ||
        `${pkg.title} ${pkg.subtitle} ${pkg.category_name} ${pkg.code}`
          .toLowerCase()
          .includes(q);
      return matchCategory && matchPricing && matchSearch;
    });
  }, [categoryCode, packagesQuery.data, pricingFilter, search]);

  const voucherMutation = useMutation({
    mutationFn: ({ code, packageId }: { code: string; packageId: number }) =>
      validateVoucher(code, packageId),
    onSuccess: (preview) => {
      setVoucherPreview(preview);
      setVoucherError('');
    },
    onError: (err) => {
      setVoucherPreview(null);
      setVoucherError(
        getApiErrorMessage(err, 'Kode voucher tidak valid atau kuota habis.') ??
          'Kode voucher tidak valid.',
      );
    },
  });

  const orderMutation = useMutation({
    mutationFn: ({ packageId, code }: { packageId: number; code?: string }) =>
      createOrder(packageId, code),
    onSuccess: (order) => {
      setCreatedOrder(order);
      setCheckoutError('');
      queryClient.invalidateQueries({ queryKey: ['billing-packages'] });
      queryClient.invalidateQueries({ queryKey: ['billing-orders'] });
      queryClient.invalidateQueries({ queryKey: ['exams'] });
    },
    onError: (err) => {
      setCheckoutError(
        getApiErrorMessage(err, 'Gagal membuat pesanan. Silakan coba lagi.') ??
          'Gagal membuat pesanan.',
      );
    },
  });

  const redeemMutation = useMutation({
    mutationFn: (code: string) => redeemAccessCode(code),
    onSuccess: (order) => {
      setRedeemedOrder(order);
      setRedeemError('');
      queryClient.invalidateQueries({ queryKey: ['billing-packages'] });
      queryClient.invalidateQueries({ queryKey: ['billing-orders'] });
      queryClient.invalidateQueries({ queryKey: ['exams'] });
    },
    onError: (err) => {
      setRedeemError(
        getApiErrorMessage(err, 'Kode akses tidak valid atau sudah habis.') ??
          'Kode akses tidak valid.',
      );
    },
  });

  const handleOpenCheckout = (pkg: TryoutPackage) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/packages' } });
      return;
    }
    setSelectedPackage(pkg);
    setVoucherCode('');
    setVoucherPreview(null);
    setVoucherError('');
    setCreatedOrder(null);
    setCheckoutError('');
  };

  const handleOpenRedeem = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/packages' } });
      return;
    }
    setRedeemOpen(true);
    setRedeemCode('');
    setRedeemError('');
    setRedeemedOrder(null);
  };

  const finalPrice = voucherPreview
    ? voucherPreview.total_idr
    : (selectedPackage?.price_idr ?? 0);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8f9ff', pb: 8 }}>
      {/* Top Hero / Nav Bar */}
      <Box
        sx={{
          bgcolor: '#0b132b',
          color: '#fff',
          py: { xs: 4, md: 5 },
          borderBottom: '1px solid rgba(255,255,255,.08)',
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 3 }}
          >
            <Button
              component={RouterLink}
              to={isAuthenticated ? '/app' : '/'}
              startIcon={<ArrowBackOutlinedIcon />}
              sx={{ color: '#dbeafe', fontWeight: 700 }}
            >
              {isAuthenticated ? 'Kembali ke Dashboard' : 'Kembali ke Beranda'}
            </Button>
            <Stack direction="row" sx={{ gap: 1.5, flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                startIcon={<ConfirmationNumberOutlinedIcon />}
                onClick={handleOpenRedeem}
                sx={{
                  borderColor: 'rgba(255,255,255,.35)',
                  color: '#fff',
                  '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,.08)' },
                }}
              >
                Punya Kode Akses Sekolah/Bimbel?
              </Button>
              {isAuthenticated ? (
                <Button
                  component={RouterLink}
                  to="/orders"
                  variant="contained"
                  startIcon={<ReceiptLongOutlinedIcon />}
                  sx={{ bgcolor: '#2563eb' }}
                >
                  Riwayat Pesanan
                </Button>
              ) : (
                <Button component={RouterLink} to="/login" variant="contained" sx={{ bgcolor: '#2563eb' }}>
                  Masuk / Daftar
                </Button>
              )}
            </Stack>
          </Stack>

          <Typography
            variant="overline"
            sx={{ color: '#93c5fd', fontWeight: 800, letterSpacing: '.12em' }}
          >
            KATALOG PAKET TRYOUT GIRAS
          </Typography>
          <Typography
            component="h1"
            variant="h3"
            sx={{ fontWeight: 900, letterSpacing: '-.03em', mt: 0.5, fontSize: { xs: '1.85rem', md: '2.6rem' } }}
          >
            Pilih Paket Tryout CPNS, UTBK, Kedinasan &amp; Sekolah
          </Typography>
          <Typography sx={{ color: '#cbd5e1', maxWidth: 680, mt: 1, lineHeight: 1.7 }}>
            Mulai langsung dengan paket gratis, tukarkan kode akses sekolah/bimbel, atau aktifkan
            paket intensif dengan voucher diskon dan konfirmasi transfer yang transparan.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        {/* Filter Bar */}
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: 3,
            border: '1px solid #e2e8f0',
            mb: 3,
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            sx={{ gap: 2, alignItems: { xs: 'stretch', md: 'center' } }}
          >
            <TextField
              fullWidth
              size="small"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari paket tryout (mis. CPNS, UTBK, Gratis)..."
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlinedIcon color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              select
              size="small"
              label="Tipe Harga"
              value={pricingFilter}
              onChange={(event) => setPricingFilter(event.target.value as 'all' | 'free' | 'paid')}
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="all">Semua Harga</MenuItem>
              <MenuItem value="free">Gratis</MenuItem>
              <MenuItem value="paid">Berbayar</MenuItem>
            </TextField>
          </Stack>

          <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap', mt: 2 }}>
            {CATEGORY_FILTERS.map((item) => {
              const active = categoryCode === item.code;
              return (
                <Chip
                  key={item.code || 'ALL'}
                  label={item.label}
                  clickable
                  color={active ? 'primary' : 'default'}
                  variant={active ? 'filled' : 'outlined'}
                  onClick={() => setCategoryCode(item.code)}
                  sx={{ fontWeight: 700 }}
                />
              );
            })}
          </Stack>
        </Paper>

        {/* Catalog List */}
        {packagesQuery.isLoading ? (
          <LoadingState message="Memuat katalog paket tryout..." />
        ) : packagesQuery.isError ? (
          <ErrorState
            message={
              getApiErrorMessage(packagesQuery.error, 'Gagal memuat daftar paket tryout.') ??
              'Gagal memuat katalog.'
            }
          />
        ) : filteredPackages.length === 0 ? (
          <Alert severity="info" sx={{ borderRadius: 3 }}>
            Belum ada paket yang cocok dengan filter pencarian Anda.
          </Alert>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
              gap: 3,
            }}
          >
            {filteredPackages.map((pkg) => (
              <Card
                key={pkg.id}
                elevation={0}
                sx={{
                  borderRadius: 4,
                  border: '1px solid',
                  borderColor: pkg.is_featured ? '#2563eb' : '#e2e8f0',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'transform 160ms ease, box-shadow 160ms ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 12px 28px rgba(15, 23, 42, .08)',
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Stack
                    direction="row"
                    sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1.5 }}
                  >
                    <Stack direction="row" sx={{ gap: 0.75, flexWrap: 'wrap' }}>
                      {pkg.badge && (
                        <Chip
                          size="small"
                          label={pkg.badge}
                          color={pkg.is_free ? 'success' : 'primary'}
                          sx={{ fontWeight: 800, fontSize: 11 }}
                        />
                      )}
                      {pkg.category_code && (
                        <Chip
                          size="small"
                          label={pkg.category_code}
                          variant="outlined"
                          sx={{ fontWeight: 700, fontSize: 11 }}
                        />
                      )}
                    </Stack>
                    {pkg.is_owned && (
                      <Chip
                        size="small"
                        icon={<CheckCircleOutlinedIcon />}
                        label="Sudah Aktif"
                        color="success"
                        variant="outlined"
                        sx={{ fontWeight: 700 }}
                      />
                    )}
                  </Stack>

                  <Typography variant="h6" sx={{ fontWeight: 900, color: '#0f172a', lineHeight: 1.3 }}>
                    {pkg.title}
                  </Typography>
                  {pkg.subtitle && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, lineHeight: 1.55 }}>
                      {pkg.subtitle}
                    </Typography>
                  )}

                  <Divider sx={{ my: 2 }} />

                  <Stack sx={{ gap: 0.85 }}>
                    {(pkg.highlights?.length ? pkg.highlights : [pkg.description]).filter(Boolean).map((item, idx) => (
                      <Stack key={idx} direction="row" sx={{ gap: 1, alignItems: 'flex-start' }}>
                        <CheckCircleOutlinedIcon sx={{ fontSize: 17, color: '#16a34a', mt: 0.25 }} />
                        <Typography variant="body2" sx={{ color: '#334155', lineHeight: 1.45 }}>
                          {item}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>

                  <Box sx={{ mt: 2, p: 1.25, borderRadius: 2, bgcolor: '#eff4ff' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: '#1e40af', display: 'block' }}>
                      Termasuk {pkg.exam_count} modul ujian • Masa aktif{' '}
                      {pkg.duration_days > 0 ? `${pkg.duration_days} hari` : 'Selamanya'}
                    </Typography>
                  </Box>
                </CardContent>

                <Box sx={{ px: 3, pb: 3, pt: 0 }}>
                  <Divider sx={{ mb: 2 }} />
                  <Stack
                    direction="row"
                    sx={{ justifyContent: 'space-between', alignItems: 'flex-end', gap: 1.5 }}
                  >
                    <Box>
                      {pkg.original_price_idr && pkg.original_price_idr > pkg.price_idr && (
                        <Typography
                          variant="caption"
                          sx={{ textDecoration: 'line-through', color: 'text.secondary', display: 'block' }}
                        >
                          {formatRupiah(pkg.original_price_idr)}
                        </Typography>
                      )}
                      <Typography
                        variant="h5"
                        sx={{ fontWeight: 900, color: pkg.is_free ? '#15803d' : '#0037b0' }}
                      >
                        {formatRupiah(pkg.price_idr)}
                      </Typography>
                    </Box>

                    {pkg.is_owned ? (
                      <Button
                        component={RouterLink}
                        to="/exams"
                        variant="outlined"
                        color="success"
                        endIcon={<ArrowForwardOutlinedIcon />}
                      >
                        Buka Ujian
                      </Button>
                    ) : (
                      <Button
                        variant="contained"
                        onClick={() => handleOpenCheckout(pkg)}
                        endIcon={<ArrowForwardOutlinedIcon />}
                      >
                        {pkg.is_free ? 'Ambil Gratis' : 'Pilih Paket'}
                      </Button>
                    )}
                  </Stack>
                </Box>
              </Card>
            ))}
          </Box>
        )}
      </Container>

      {/* Checkout / Activation Dialog */}
      <Dialog
        open={Boolean(selectedPackage)}
        onClose={() => !orderMutation.isPending && setSelectedPackage(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 900 }}>
          {createdOrder
            ? createdOrder.status === 'PAID'
              ? 'Paket Berhasil Diaktifkan!'
              : `Invoice ${createdOrder.invoice_number}`
            : selectedPackage?.is_free
              ? 'Klaim Paket Gratis'
              : 'Checkout Paket Tryout'}
        </DialogTitle>

        <DialogContent dividers>
          {!createdOrder && selectedPackage && (
            <Stack sx={{ gap: 2.5 }}>
              <Box sx={{ p: 2, borderRadius: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                  {selectedPackage.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {selectedPackage.exam_count} modul ujian • Masa aktif{' '}
                  {selectedPackage.duration_days > 0
                    ? `${selectedPackage.duration_days} hari`
                    : 'Selamanya'}
                </Typography>
              </Box>

              {!selectedPackage.is_free && (
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                    Punya Kode Voucher / Diskon? (Opsional)
                  </Typography>
                  <Stack direction="row" sx={{ gap: 1 }}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Contoh: GIRAS50"
                      value={voucherCode}
                      onChange={(event) => {
                        setVoucherCode(event.target.value.toUpperCase());
                        setVoucherPreview(null);
                        setVoucherError('');
                      }}
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <LocalOfferOutlinedIcon fontSize="small" color="action" />
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                    <Button
                      variant="outlined"
                      disabled={!voucherCode.trim() || voucherMutation.isPending}
                      onClick={() =>
                        voucherMutation.mutate({
                          code: voucherCode.trim(),
                          packageId: selectedPackage.id,
                        })
                      }
                    >
                      {voucherMutation.isPending ? 'Cek...' : 'Terapkan'}
                    </Button>
                  </Stack>
                  {voucherError && (
                    <Alert severity="error" sx={{ mt: 1.5 }}>
                      {voucherError}
                    </Alert>
                  )}
                  {voucherPreview && (
                    <Alert severity="success" sx={{ mt: 1.5 }}>
                      Voucher <strong>{voucherPreview.code}</strong> diterapkan — hemat{' '}
                      <strong>{formatRupiah(voucherPreview.discount_idr)}</strong>!
                    </Alert>
                  )}
                </Box>
              )}

              <Box sx={{ p: 2, borderRadius: 2, bgcolor: '#eff4ff' }}>
                <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.75 }}>
                  <Typography variant="body2" color="text.secondary">
                    Subtotal Paket
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {formatRupiah(selectedPackage.price_idr)}
                  </Typography>
                </Stack>
                {voucherPreview && voucherPreview.discount_idr > 0 && (
                  <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.75 }}>
                    <Typography variant="body2" color="success.main">
                      Diskon ({voucherPreview.code})
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ fontWeight: 700 }}>
                      -{formatRupiah(voucherPreview.discount_idr)}
                    </Typography>
                  </Stack>
                )}
                <Divider sx={{ my: 1 }} />
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                    Total Bayar
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 900, color: '#0037b0' }}>
                    {formatRupiah(finalPrice)}
                  </Typography>
                </Stack>
              </Box>

              {checkoutError && <Alert severity="error">{checkoutError}</Alert>}
            </Stack>
          )}

          {createdOrder && createdOrder.status === 'PAID' && (
            <Stack sx={{ gap: 2 }}>
              <Alert icon={<VerifiedUserOutlinedIcon />} severity="success">
                Paket <strong>{createdOrder.package_title}</strong> sudah aktif pada akun Anda
                (Invoice: <strong>{createdOrder.invoice_number}</strong>). Seluruh ujian di dalam
                paket kini siap dikerjakan.
              </Alert>
            </Stack>
          )}

          {createdOrder && createdOrder.status === 'PENDING_PAYMENT' && (
            <Stack sx={{ gap: 2 }}>
              <Alert severity="info">
                Pesanan berhasil dibuat! Selesaikan pembayaran sebesar{' '}
                <strong>{formatRupiah(createdOrder.total_idr)}</strong> untuk mengaktifkan paket.
              </Alert>

              {createdOrder.payment_url ? (
                <Button
                  href={createdOrder.payment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  size="large"
                  fullWidth
                >
                  Lanjut Bayar Sekarang (Payment Gateway)
                </Button>
              ) : (
                <Paper
                  variant="outlined"
                  sx={{ p: 2, borderRadius: 2, bgcolor: '#f8fafc', borderColor: '#cbd5e1' }}
                >
                  <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mb: 1 }}>
                    <AccountBalanceOutlinedIcon color="primary" />
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                      Instruksi Transfer Bank / QRIS Manual
                    </Typography>
                  </Stack>
                  <Typography variant="body2">
                    Bank: <strong>{createdOrder.payment_instructions?.bank_name}</strong>
                  </Typography>
                  <Typography variant="body2">
                    No. Rekening: <strong>{createdOrder.payment_instructions?.account_number}</strong>
                  </Typography>
                  <Typography variant="body2">
                    Atas Nama: <strong>{createdOrder.payment_instructions?.account_name}</strong>
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.75 }}>
                    Nominal Transfer:{' '}
                    <strong style={{ color: '#0037b0' }}>
                      {formatRupiah(createdOrder.total_idr)}
                    </strong>
                  </Typography>

                  {createdOrder.payment_instructions?.qris_image_url && (
                    <Box
                      component="img"
                      src={createdOrder.payment_instructions.qris_image_url}
                      alt="QRIS Pembayaran GIRAS"
                      sx={{ mt: 1.5, maxWidth: 220, borderRadius: 2, display: 'block' }}
                    />
                  )}

                  {createdOrder.payment_instructions?.whatsapp_url && (
                    <Button
                      href={createdOrder.payment_instructions.whatsapp_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="contained"
                      color="success"
                      startIcon={<WhatsAppIcon />}
                      sx={{ mt: 2 }}
                      fullWidth
                    >
                      Konfirmasi Bukti Transfer via WhatsApp
                    </Button>
                  )}
                </Paper>
              )}

              <Typography variant="caption" color="text.secondary">
                Anda juga dapat menginput referensi transfer kapan saja di halaman{' '}
                <strong>Riwayat Pesanan</strong>.
              </Typography>
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          {!createdOrder && selectedPackage ? (
            <>
              <Button onClick={() => setSelectedPackage(null)} disabled={orderMutation.isPending}>
                Batal
              </Button>
              <Button
                variant="contained"
                disabled={orderMutation.isPending}
                onClick={() =>
                  orderMutation.mutate({
                    packageId: selectedPackage.id,
                    code: voucherPreview?.code || voucherCode.trim() || undefined,
                  })
                }
                startIcon={
                  orderMutation.isPending ? <CircularProgress size={16} color="inherit" /> : undefined
                }
              >
                {orderMutation.isPending
                  ? 'Memproses...'
                  : finalPrice === 0
                    ? 'Aktifkan Sekarang (Gratis)'
                    : 'Buat Invoice Pesanan'}
              </Button>
            </>
          ) : createdOrder?.status === 'PAID' ? (
            <>
              <Button onClick={() => setSelectedPackage(null)}>Tutup</Button>
              <Button component={RouterLink} to="/exams" variant="contained">
                Mulai Kerjakan Ujian
              </Button>
            </>
          ) : (
            <>
              <Button onClick={() => setSelectedPackage(null)}>Tutup</Button>
              <Button component={RouterLink} to="/orders" variant="contained">
                Lihat &amp; Konfirmasi di Riwayat Pesanan
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* School / Bimbel Access Code Redeem Dialog */}
      <Dialog
        open={redeemOpen}
        onClose={() => !redeemMutation.isPending && setRedeemOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 900 }}>Klaim Kode Akses Sekolah / Bimbel</DialogTitle>
        <DialogContent dividers>
          {redeemedOrder ? (
            <Alert severity="success">
              Kode akses berhasil ditukarkan! Paket <strong>{redeemedOrder.package_title}</strong>{' '}
              kini aktif di akun Anda.
            </Alert>
          ) : (
            <Stack sx={{ gap: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Masukkan kode akses 100% gratis dari sekolah, kampus, atau bimbel mitra GIRAS untuk
                langsung membuka modul tryout.
              </Typography>
              {redeemError && <Alert severity="error">{redeemError}</Alert>}
              <TextField
                autoFocus
                fullWidth
                label="Kode Akses"
                placeholder="Contoh: SEKOLAHGRATIS"
                value={redeemCode}
                onChange={(event) => setRedeemCode(event.target.value.toUpperCase())}
                disabled={redeemMutation.isPending}
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          {redeemedOrder ? (
            <>
              <Button onClick={() => setRedeemOpen(false)}>Tutup</Button>
              <Button component={RouterLink} to="/exams" variant="contained">
                Buka Daftar Ujian
              </Button>
            </>
          ) : (
            <>
              <Button onClick={() => setRedeemOpen(false)} disabled={redeemMutation.isPending}>
                Batal
              </Button>
              <Button
                variant="contained"
                disabled={!redeemCode.trim() || redeemMutation.isPending}
                onClick={() => redeemMutation.mutate(redeemCode.trim())}
                startIcon={
                  redeemMutation.isPending ? <CircularProgress size={16} color="inherit" /> : undefined
                }
              >
                {redeemMutation.isPending ? 'Memverifikasi...' : 'Klaim Kode'}
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
