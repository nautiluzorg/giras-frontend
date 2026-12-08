import { useState } from 'react';

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';

import { getApiErrorMessage } from '@/core/api/apiError';

import { createOrder, redeemAccessCode, validateVoucher } from '../api/billingApi';
import {
  formatRupiah,
  type OrderRecord,
  type TryoutPackage,
  type VoucherPreview,
} from '../types/billing.types';

export function PackageCheckoutDialog({
  selectedPackage,
  onClose,
}: {
  selectedPackage: TryoutPackage | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherPreview, setVoucherPreview] = useState<VoucherPreview | null>(null);
  const [voucherError, setVoucherError] = useState('');
  const [createdOrder, setCreatedOrder] = useState<OrderRecord | null>(null);
  const [checkoutError, setCheckoutError] = useState('');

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

  const handleClose = () => {
    if (orderMutation.isPending) return;
    setVoucherCode('');
    setVoucherPreview(null);
    setVoucherError('');
    setCreatedOrder(null);
    setCheckoutError('');
    onClose();
  };

  const finalPrice = voucherPreview
    ? voucherPreview.total_idr
    : (selectedPackage?.price_idr ?? 0);

  return (
    <Dialog open={Boolean(selectedPackage)} onClose={handleClose} maxWidth="sm" fullWidth>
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
          <Alert icon={<VerifiedUserOutlinedIcon />} severity="success">
            Paket <strong>{createdOrder.package_title}</strong> sudah aktif pada akun Anda (Invoice:{' '}
            <strong>{createdOrder.invoice_number}</strong>). Seluruh ujian di dalam paket kini siap
            dikerjakan.
          </Alert>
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
                  <strong style={{ color: '#0037b0' }}>{formatRupiah(createdOrder.total_idr)}</strong>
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
            <Button onClick={handleClose} disabled={orderMutation.isPending}>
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
            <Button onClick={handleClose}>Tutup</Button>
            <Button component={RouterLink} to="/exams" variant="contained">
              Mulai Kerjakan Ujian
            </Button>
          </>
        ) : (
          <>
            <Button onClick={handleClose}>Tutup</Button>
            <Button component={RouterLink} to="/orders" variant="contained">
              Lihat &amp; Konfirmasi di Riwayat Pesanan
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}

export function RedeemAccessCodeDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [redeemCode, setRedeemCode] = useState('');
  const [redeemError, setRedeemError] = useState('');
  const [redeemedOrder, setRedeemedOrder] = useState<OrderRecord | null>(null);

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

  const handleClose = () => {
    if (redeemMutation.isPending) return;
    setRedeemCode('');
    setRedeemError('');
    setRedeemedOrder(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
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
            <Button onClick={handleClose}>Tutup</Button>
            <Button component={RouterLink} to="/exams" variant="contained">
              Buka Daftar Ujian
            </Button>
          </>
        ) : (
          <>
            <Button onClick={handleClose} disabled={redeemMutation.isPending}>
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
  );
}
