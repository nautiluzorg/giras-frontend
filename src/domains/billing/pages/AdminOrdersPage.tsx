import { useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CurrencyExchangeOutlinedIcon from '@mui/icons-material/CurrencyExchangeOutlined';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';

import { approveOrderManually, cancelOrder, listOrders, refundOrder } from '../api/billingApi';
import {
  formatRupiah,
  type OrderRecord,
  type OrderStatus,
} from '../types/billing.types';

const STATUS_FILTERS: { value: OrderStatus | ''; label: string }[] = [
  { value: 'PENDING_PAYMENT', label: 'Menunggu Verifikasi' },
  { value: 'PAID', label: 'Lunas / Aktif' },
  { value: 'REFUNDED', label: 'Refunded / Dikembalikan' },
  { value: 'CANCELLED', label: 'Dibatalkan' },
  { value: '', label: 'Semua Status' },
];

export default function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('PENDING_PAYMENT');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const debouncedSearch = useDebouncedValue(search.trim());
  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; text: string } | null>(
    null,
  );

  // Approve modal state
  const [approveTarget, setApproveTarget] = useState<OrderRecord | null>(null);
  const [adminNote, setAdminNote] = useState('');

  // Refund modal state
  const [refundTarget, setRefundTarget] = useState<OrderRecord | null>(null);
  const [refundNote, setRefundNote] = useState('');
  const [revokeAccess, setRevokeAccess] = useState(true);

  const ordersQuery = useQuery({
    queryKey: ['billing-orders', 'all', statusFilter, debouncedSearch, page, pageSize],
    queryFn: () =>
      listOrders({
        scope: 'all',
        status: statusFilter,
        search: debouncedSearch || undefined,
        page,
        page_size: pageSize,
      }),
    placeholderData: keepPreviousData,
  });

  const approveMutation = useMutation({
    mutationFn: ({ invoice, note }: { invoice: string; note: string }) =>
      approveOrderManually(invoice, note),
    onSuccess: (updated) => {
      setApproveTarget(null);
      setAdminNote('');
      setFeedback({
        severity: 'success',
        text: `Invoice ${updated.invoice_number} (${updated.username}) disetujui. Akses ujian pada paket otomatis aktif!`,
      });
      queryClient.invalidateQueries({ queryKey: ['billing-orders'] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal menyetujui pembayaran.') ?? 'Gagal approve order.',
      });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (invoice: string) => cancelOrder(invoice, 'Dibatalkan oleh Admin'),
    onSuccess: (updated) => {
      setFeedback({
        severity: 'success',
        text: `Invoice ${updated.invoice_number} dibatalkan dan kuota voucher (jika ada) dikembalikan.`,
      });
      queryClient.invalidateQueries({ queryKey: ['billing-orders'] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal membatalkan pesanan.') ?? 'Gagal batalkan pesanan.',
      });
    },
  });

  const refundMutation = useMutation({
    mutationFn: ({
      invoice,
      note,
      revoke,
    }: {
      invoice: string;
      note: string;
      revoke: boolean;
    }) => refundOrder(invoice, { admin_note: note, revoke_access: revoke }),
    onSuccess: (updated) => {
      setRefundTarget(null);
      setRefundNote('');
      setRevokeAccess(true);
      setFeedback({
        severity: 'success',
        text: `Invoice ${updated.invoice_number} berhasil direfund (status REFUNDED).`,
      });
      queryClient.invalidateQueries({ queryKey: ['billing-orders'] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal memproses refund order.') ?? 'Gagal refund.',
      });
    },
  });

  const visibleOrders = ordersQuery.data?.results ?? [];
  const totalCount = ordersQuery.data?.count ?? 0;

  return (
    <Box sx={{ pb: 6 }}>
      <PageHeader
        title="Verifikasi Pembayaran (Admin)"
        description="Tinjau konfirmasi transfer manual peserta dan aktifkan akses paket tryout secara otomatis."
      />

      {feedback && (
        <Alert
          severity={feedback.severity}
          sx={{ mt: 2 }}
          onClose={() => setFeedback(null)}
        >
          {feedback.text}
        </Alert>
      )}

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ gap: 2, mt: 3, mb: 2.5, alignItems: { xs: 'stretch', sm: 'center' } }}
      >
        <TextField
          select
          size="small"
          label="Status Order"
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value as OrderStatus | '');
            setPage(1);
          }}
          sx={{ minWidth: 220 }}
        >
          {STATUS_FILTERS.map((opt) => (
            <MenuItem key={opt.value || 'ALL'} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          size="small"
          fullWidth
          placeholder="Cari invoice, username, email, atau referensi transfer..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
      </Stack>

      {ordersQuery.isLoading ? (
        <LoadingState message="Memuat daftar pesanan..." />
      ) : ordersQuery.isError ? (
        <ErrorState
          message={
            getApiErrorMessage(ordersQuery.error, 'Gagal memuat data pesanan.') ??
            'Gagal memuat pesanan.'
          }
        />
      ) : visibleOrders.length === 0 ? (
        <Alert severity="info">Tidak ada pesanan pada filter status ini.</Alert>
      ) : (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff', overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                <TableCell sx={{ fontWeight: 800 }}>Invoice</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Peserta</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Paket</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>
                  Total
                </TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Bukti / Referensi</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>
                  Aksi
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {visibleOrders.map((order) => (
                <TableRow key={order.invoice_number} hover>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: '#0037b0' }}>
                      {order.invoice_number}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(order.created_at).toLocaleString('id-ID')}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {order.username}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {order.user_email || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {order.package_title}
                    </Typography>
                    {order.voucher_code && (
                      <Chip size="small" label={`Voucher: ${order.voucher_code}`} sx={{ mt: 0.5 }} />
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontWeight: 800 }}>
                      {formatRupiah(order.total_idr)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {order.payment_provider}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {order.payment_reference ? (
                      <>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {order.payment_reference}
                        </Typography>
                        {order.customer_note && (
                          <Typography variant="caption" color="text.secondary">
                            {order.customer_note}
                          </Typography>
                        )}
                      </>
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        Belum konfirmasi
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={order.status}
                      color={
                        order.status === 'PAID'
                          ? 'success'
                          : order.status === 'PENDING_PAYMENT'
                            ? 'warning'
                            : order.status === 'REFUNDED'
                              ? 'secondary'
                              : 'default'
                      }
                      sx={{ fontWeight: 700 }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    {order.status === 'PENDING_PAYMENT' ? (
                      <Stack direction="row" sx={{ gap: 1, justifyContent: 'flex-end' }}>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<CheckCircleOutlinedIcon />}
                          onClick={() => {
                            setApproveTarget(order);
                            setAdminNote('');
                          }}
                        >
                          Approve
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          startIcon={<CancelOutlinedIcon />}
                          disabled={cancelMutation.isPending}
                          onClick={() => cancelMutation.mutate(order.invoice_number)}
                        >
                          Batal
                        </Button>
                      </Stack>
                    ) : order.status === 'PAID' ? (
                      <Stack
                        direction="row"
                        sx={{ gap: 1, justifyContent: 'flex-end', alignItems: 'center' }}
                      >
                        {order.approved_by_username && (
                          <Typography variant="caption" color="text.secondary">
                            by {order.approved_by_username}
                          </Typography>
                        )}
                        <Button
                          size="small"
                          variant="outlined"
                          color="warning"
                          startIcon={<CurrencyExchangeOutlinedIcon />}
                          onClick={() => {
                            setRefundTarget(order);
                            setRefundNote('');
                            setRevokeAccess(true);
                          }}
                        >
                          Refund
                        </Button>
                      </Stack>
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        {order.admin_note
                          ? order.admin_note
                          : order.approved_by_username
                            ? `Approved by ${order.approved_by_username}`
                            : '-'}
                      </Typography>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <ServerTablePagination
            count={totalCount}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(nextSize) => {
              setPageSize(nextSize);
              setPage(1);
            }}
          />
        </Card>
      )}

      {/* Approve Confirmation Dialog */}
      <Dialog
        open={Boolean(approveTarget)}
        onClose={() => !approveMutation.isPending && setApproveTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Setujui &amp; Aktifkan Paket</DialogTitle>
        <DialogContent dividers>
          <Stack sx={{ gap: 2 }}>
            <Typography variant="body2">
              Setujui pembayaran invoice <strong>{approveTarget?.invoice_number}</strong> dari{' '}
              <strong>{approveTarget?.username}</strong> sebesar{' '}
              <strong>{formatRupiah(approveTarget?.total_idr ?? 0)}</strong>?
            </Typography>
            <Alert severity="info">
              Seluruh ujian dalam paket <strong>{approveTarget?.package_title}</strong> akan langsung
              terbuka untuk peserta ini.
            </Alert>
            <TextField
              fullWidth
              label="Catatan verifikasi admin (Opsional)"
              placeholder="Contoh: Mutasi BCA 08/12 cocok"
              value={adminNote}
              onChange={(event) => setAdminNote(event.target.value)}
              disabled={approveMutation.isPending}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setApproveTarget(null)} disabled={approveMutation.isPending}>
            Batal
          </Button>
          <Button
            variant="contained"
            color="success"
            disabled={approveMutation.isPending}
            onClick={() =>
              approveTarget &&
              approveMutation.mutate({
                invoice: approveTarget.invoice_number,
                note: adminNote.trim(),
              })
            }
            startIcon={
              approveMutation.isPending ? <CircularProgress size={16} color="inherit" /> : undefined
            }
          >
            {approveMutation.isPending ? 'Memproses...' : 'Ya, Approve & Aktifkan'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Refund Confirmation Dialog */}
      <Dialog
        open={Boolean(refundTarget)}
        onClose={() => !refundMutation.isPending && setRefundTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Proses Refund Pesanan</DialogTitle>
        <DialogContent dividers>
          <Stack sx={{ gap: 2 }}>
            <Typography variant="body2">
              Ubah status invoice <strong>{refundTarget?.invoice_number}</strong> milik{' '}
              <strong>{refundTarget?.username}</strong> ({formatRupiah(refundTarget?.total_idr ?? 0)}
              ) menjadi <strong>REFUNDED</strong>?
            </Typography>
            <Alert severity="warning">
              Tindakan ini dicatat ke Audit Log dan tidak dapat dikembalikan menjadi PAID secara
              otomatis.
            </Alert>
            <FormControlLabel
              control={
                <Checkbox
                  checked={revokeAccess}
                  onChange={(event) => setRevokeAccess(event.target.checked)}
                  disabled={refundMutation.isPending}
                />
              }
              label={
                <Typography variant="body2">
                  Cabut akses ujian (ExamEnrollment) terkait paket ini secara otomatis
                </Typography>
              }
            />
            <TextField
              fullWidth
              multiline
              minRows={2}
              label="Alasan / Catatan Refund"
              placeholder="Contoh: Double transfer, dana dikembalikan via BCA"
              value={refundNote}
              onChange={(event) => setRefundNote(event.target.value)}
              disabled={refundMutation.isPending}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setRefundTarget(null)} disabled={refundMutation.isPending}>
            Batal
          </Button>
          <Button
            variant="contained"
            color="warning"
            disabled={refundMutation.isPending}
            onClick={() =>
              refundTarget &&
              refundMutation.mutate({
                invoice: refundTarget.invoice_number,
                note: refundNote.trim(),
                revoke: revokeAccess,
              })
            }
            startIcon={
              refundMutation.isPending ? <CircularProgress size={16} color="inherit" /> : undefined
            }
          >
            {refundMutation.isPending ? 'Memproses...' : 'Konfirmasi Refund'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
