import { useState, type FormEvent } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import LocalMallOutlinedIcon from '@mui/icons-material/LocalMallOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';

import ConfirmDialog from '@/components/ui/ConfirmDialog';
import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';

import {
  cancelOrder,
  confirmManualTransfer,
  listOrders,
} from '../api/billingApi';
import B2CSubscriptionSection from '../components/B2CSubscriptionSection';
import {
  formatRupiah,
  type OrderRecord,
  type OrderStatus,
} from '../types/billing.types';

function orderStatusMeta(status: OrderStatus): {
  label: string;
  color: 'success' | 'warning' | 'error' | 'secondary' | 'default';
} {
  switch (status) {
    case 'PAID':
      return { label: 'Lunas • Aktif', color: 'success' };
    case 'PENDING_PAYMENT':
      return { label: 'Menunggu Pembayaran', color: 'warning' };
    case 'REFUNDED':
      return { label: 'Dana Dikembalikan (Refunded)', color: 'secondary' };
    case 'CANCELLED':
      return { label: 'Dibatalkan', color: 'default' };
    case 'EXPIRED':
      return { label: 'Kedaluwarsa', color: 'error' };
    default:
      return { label: status, color: 'error' };
  }
}

export default function OrdersPage() {
  const queryClient = useQueryClient();
  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; text: string } | null>(
    null,
  );

  // Confirm manual transfer dialog state
  const [confirmTarget, setConfirmTarget] = useState<OrderRecord | null>(null);
  const [cancelTargetInvoice, setCancelTargetInvoice] = useState<string | null>(null);
  const [paymentRef, setPaymentRef] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [confirmError, setConfirmError] = useState('');

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const ordersQuery = useQuery({
    queryKey: ['billing-orders', 'mine', page, pageSize],
    queryFn: () => listOrders({ page, page_size: pageSize }),
    placeholderData: keepPreviousData,
  });

  const orders = ordersQuery.data?.results ?? [];
  const totalOrders = ordersQuery.data?.count ?? 0;

  const confirmMutation = useMutation({
    mutationFn: ({
      invoice,
      reference,
      note,
    }: {
      invoice: string;
      reference: string;
      note: string;
    }) => confirmManualTransfer(invoice, reference, note),
    onSuccess: (updated) => {
      setConfirmTarget(null);
      setPaymentRef('');
      setCustomerNote('');
      setConfirmError('');
      setFeedback({
        severity: 'success',
        text: `Konfirmasi transfer untuk ${updated.invoice_number} tercatat. Admin akan segera memverifikasi pembayaran Anda.`,
      });
      queryClient.invalidateQueries({ queryKey: ['billing-orders'] });
    },
    onError: (err) => {
      setConfirmError(
        getApiErrorMessage(err, 'Gagal mengirim konfirmasi transfer.') ?? 'Gagal mengirim konfirmasi.',
      );
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (invoice: string) => cancelOrder(invoice),
    onSuccess: (updated) => {
      setFeedback({
        severity: 'success',
        text: `Pesanan ${updated.invoice_number} berhasil dibatalkan.`,
      });
      queryClient.invalidateQueries({ queryKey: ['billing-orders'] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal membatalkan pesanan.') ?? 'Gagal membatalkan pesanan.',
      });
    },
  });

  const handleConfirmSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!confirmTarget) return;
    if (!paymentRef.trim()) {
      setConfirmError('Masukkan nomor referensi transfer atau nama pengirim rekening.');
      return;
    }
    confirmMutation.mutate({
      invoice: confirmTarget.invoice_number,
      reference: paymentRef.trim(),
      note: customerNote.trim(),
    });
  };

  return (
    <Box sx={{ width: '100%', pb: 6 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 3 }}
      >
        <PageHeader
          title="Pesanan & Pembayaran Saya"
          description="Pantau status invoice paket tryout, instruksi transfer, dan riwayat klaim kode akses."
        />
        <Button
          component={RouterLink}
          to="/packages"
          variant="contained"
          startIcon={<LocalMallOutlinedIcon />}
        >
          Lihat Katalog Paket
        </Button>
      </Stack>

      {feedback && (
        <Alert
          severity={feedback.severity}
          sx={{ mb: 3 }}
          onClose={() => setFeedback(null)}
        >
          {feedback.text}
        </Alert>
      )}

      <B2CSubscriptionSection />

      {ordersQuery.isLoading ? (
        <LoadingState message="Memuat riwayat pesanan..." />
      ) : ordersQuery.isError ? (
        <ErrorState
          message={
            getApiErrorMessage(ordersQuery.error, 'Gagal memuat riwayat pesanan.') ??
            'Gagal memuat pesanan.'
          }
        />
      ) : !orders.length ? (
        <Paper
          elevation={0}
          sx={{ p: 4, borderRadius: 3, border: '1px solid #e5eeff', textAlign: 'center' }}
        >
          <ReceiptLongOutlinedIcon sx={{ fontSize: 44, color: '#94a3b8', mb: 1 }} />
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            Belum ada pesanan paket
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, mb: 2.5 }}>
            Jelajahi katalog paket gratis &amp; intensif atau tukarkan kode akses sekolah/bimbel
            untuk membuka simulasi ujian.
          </Typography>
          <Button component={RouterLink} to="/packages" variant="contained">
            Jelajahi Katalog Paket
          </Button>
        </Paper>
      ) : (
        <Stack sx={{ gap: 2.5 }}>
          {orders.map((order) => {
            const meta = orderStatusMeta(order.status);
            const isPending = order.status === 'PENDING_PAYMENT';
            const isPaid = order.status === 'PAID';
            const instructions = order.payment_instructions ?? {};

            return (
              <Card
                key={order.invoice_number}
                elevation={0}
                sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 1.5 }}
                  >
                    <Box>
                      <Stack direction="row" sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 900, color: '#0037b0' }}>
                          {order.invoice_number}
                        </Typography>
                        <Chip
                          size="small"
                          label={meta.label}
                          color={meta.color}
                          icon={isPaid ? <CheckCircleOutlinedIcon /> : undefined}
                          sx={{ fontWeight: 700 }}
                        />
                        {order.voucher_code && (
                          <Chip
                            size="small"
                            variant="outlined"
                            label={`Voucher: ${order.voucher_code}`}
                          />
                        )}
                      </Stack>
                      <Typography variant="h6" sx={{ fontWeight: 800, mt: 0.75 }}>
                        {order.package_title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Dibuat: {new Date(order.created_at).toLocaleString('id-ID')}
                        {order.paid_at && ` • Aktif: ${new Date(order.paid_at).toLocaleString('id-ID')}`}
                      </Typography>
                    </Box>

                    <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                      {order.discount_idr > 0 && (
                        <Typography variant="caption" color="success.main" sx={{ display: 'block', fontWeight: 700 }}>
                          Hemat {formatRupiah(order.discount_idr)}
                        </Typography>
                      )}
                      <Typography variant="h5" sx={{ fontWeight: 900, color: '#0f172a' }}>
                        {formatRupiah(order.total_idr)}
                      </Typography>
                    </Box>
                  </Stack>

                  {isPending && (
                    <>
                      <Divider sx={{ my: 2 }} />
                      {order.payment_url ? (
                        <Button
                          href={order.payment_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="contained"
                        >
                          Lanjutkan Pembayaran Online
                        </Button>
                      ) : (
                        <Paper
                          variant="outlined"
                          sx={{ p: 2, borderRadius: 2, bgcolor: '#f8fafc', borderColor: '#cbd5e1' }}
                        >
                          <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mb: 1 }}>
                            <AccountBalanceOutlinedIcon color="primary" fontSize="small" />
                            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                              Transfer Bank / QRIS Manual
                            </Typography>
                          </Stack>
                          <Typography variant="body2">
                            <strong>{instructions.bank_name || 'Bank'}</strong> —{' '}
                            <strong>{instructions.account_number || '-'}</strong> a.n.{' '}
                            <strong>{instructions.account_name || 'GIRAS'}</strong>
                          </Typography>
                          {order.payment_reference ? (
                            <Alert severity="info" sx={{ mt: 1.5 }}>
                              Referensi transfer Anda tercatat:{' '}
                              <strong>{order.payment_reference}</strong>
                              {order.customer_note ? ` (${order.customer_note})` : ''}. Menunggu
                              verifikasi Admin.
                            </Alert>
                          ) : (
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                              Setelah transfer, klik "Konfirmasi Transfer" agar Admin dapat segera
                              mengaktifkan akses ujian Anda.
                            </Typography>
                          )}

                          <Stack direction="row" sx={{ gap: 1.25, flexWrap: 'wrap', mt: 2 }}>
                            <Button
                              size="small"
                              variant="contained"
                              onClick={() => {
                                setConfirmTarget(order);
                                setPaymentRef(order.payment_reference || '');
                                setCustomerNote(order.customer_note || '');
                                setConfirmError('');
                              }}
                            >
                              {order.payment_reference
                                ? 'Ubah Referensi Transfer'
                                : 'Konfirmasi Sudah Transfer'}
                            </Button>
                            {instructions.whatsapp_url && (
                              <Button
                                size="small"
                                variant="outlined"
                                color="success"
                                startIcon={<WhatsAppIcon />}
                                href={instructions.whatsapp_url}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Chat Admin WhatsApp
                              </Button>
                            )}
                            <Button
                              size="small"
                              variant="text"
                              color="error"
                              startIcon={<CancelOutlinedIcon />}
                              disabled={cancelMutation.isPending}
                              onClick={() => setCancelTargetInvoice(order.invoice_number)}
                            >
                              Batalkan
                            </Button>
                          </Stack>
                        </Paper>
                      )}
                    </>
                  )}

                  {isPaid && (
                    <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                      <Button
                        component={RouterLink}
                        to="/exams"
                        variant="outlined"
                        color="success"
                        endIcon={<ArrowForwardOutlinedIcon />}
                      >
                        Buka Daftar Ujian
                      </Button>
                    </Box>
                  )}
                </CardContent>
              </Card>
            );
          })}
          {totalOrders > 0 && (
            <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff', overflow: 'hidden' }}>
              <ServerTablePagination
                count={totalOrders}
                page={page}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={(nextSize) => {
                  setPageSize(nextSize);
                  setPage(1);
                }}
                rowsPerPageOptions={[5, 10, 20, 50]}
              />
            </Card>
          )}
        </Stack>
      )}

      {/* Manual Transfer Confirmation Dialog */}
      <Dialog
        open={Boolean(confirmTarget)}
        onClose={() => !confirmMutation.isPending && setConfirmTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Konfirmasi Bukti Transfer</DialogTitle>
        <Box component="form" onSubmit={handleConfirmSubmit}>
          <DialogContent dividers>
            <Stack sx={{ gap: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Invoice <strong>{confirmTarget?.invoice_number}</strong> sebesar{' '}
                <strong>{formatRupiah(confirmTarget?.total_idr ?? 0)}</strong>.
              </Typography>
              {confirmError && <Alert severity="error">{confirmError}</Alert>}
              <TextField
                autoFocus
                fullWidth
                required
                label="No. Referensi / Nama Pengirim"
                placeholder="Contoh: BCA a.n. Budi Santoso / Ref 88291"
                value={paymentRef}
                onChange={(event) => setPaymentRef(event.target.value)}
                disabled={confirmMutation.isPending}
              />
              <TextField
                fullWidth
                multiline
                minRows={2}
                label="Catatan tambahan (Opsional)"
                placeholder="Waktu transfer, bank pengirim, dll."
                value={customerNote}
                onChange={(event) => setCustomerNote(event.target.value)}
                disabled={confirmMutation.isPending}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setConfirmTarget(null)} disabled={confirmMutation.isPending}>
              Batal
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={confirmMutation.isPending}
              startIcon={
                confirmMutation.isPending ? <CircularProgress size={16} color="inherit" /> : undefined
              }
            >
              {confirmMutation.isPending ? 'Mengirim...' : 'Kirim Konfirmasi'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <ConfirmDialog
        open={Boolean(cancelTargetInvoice)}
        title="Batalkan Pesanan?"
        description={`Pesanan ${cancelTargetInvoice ?? ''} akan dibatalkan dan tidak dapat dilanjutkan pembayarannya.`}
        confirmLabel="Ya, Batalkan"
        loading={cancelMutation.isPending}
        onClose={() => setCancelTargetInvoice(null)}
        onConfirm={() => {
          if (cancelTargetInvoice) {
            cancelMutation.mutate(cancelTargetInvoice, {
              onSettled: () => setCancelTargetInvoice(null),
            });
          }
        }}
      />
    </Box>
  );
}
