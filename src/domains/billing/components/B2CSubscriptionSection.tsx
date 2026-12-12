import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CardMembershipOutlinedIcon from '@mui/icons-material/CardMembershipOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';
import { PARTICIPANT_ROLES } from '@/core/auth/auth.types';

import {
  cancelB2CSubscription,
  checkoutB2CSubscription,
  confirmB2CSubscriptionTransfer,
  listB2CPlans,
  listMySubscriptions,
} from '../api/billingApi';
import { formatRupiah } from '../types/billing.types';

export default function B2CSubscriptionSection() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const canSubscribeB2C = userHasAnyRole(user, PARTICIPANT_ROLES);
  const [transferRefs, setTransferRefs] = useState<Record<string, string>>({});
  const [cancelInvoice, setCancelInvoice] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; text: string } | null>(
    null,
  );

  const plansQuery = useQuery({
    queryKey: ['billing-b2c-plans'],
    queryFn: listB2CPlans,
    enabled: canSubscribeB2C,
  });

  const subsQuery = useQuery({
    queryKey: ['billing-my-subscriptions'],
    queryFn: () => listMySubscriptions({ page_size: 20 }),
    enabled: canSubscribeB2C,
  });

  const checkoutMutation = useMutation({
    mutationFn: checkoutB2CSubscription,
    onSuccess: (sub) => {
      setFeedback({
        severity: 'success',
        text:
          sub.status === 'ACTIVE'
            ? `Langganan ${sub.plan_name} langsung aktif (${sub.invoice_number}).`
            : `Tagihan langganan ${sub.invoice_number} dibuat. Kirim referensi transfer agar admin dapat mengaktifkan.`,
      });
      queryClient.invalidateQueries({ queryKey: ['billing-my-subscriptions'] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal memulai langganan.') ?? 'Gagal checkout langganan.',
      });
    },
  });

  const confirmMutation = useMutation({
    mutationFn: ({ invoice, reference }: { invoice: string; reference: string }) =>
      confirmB2CSubscriptionTransfer(invoice, reference),
    onSuccess: (sub) => {
      setFeedback({
        severity: 'success',
        text: `Konfirmasi transfer untuk ${sub.invoice_number} berhasil dicatat.`,
      });
      queryClient.invalidateQueries({ queryKey: ['billing-my-subscriptions'] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal konfirmasi transfer.') ?? 'Gagal konfirmasi.',
      });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: cancelB2CSubscription,
    onSuccess: (sub) => {
      setFeedback({
        severity: 'success',
        text: `Langganan ${sub.invoice_number} dibatalkan.`,
      });
      queryClient.invalidateQueries({ queryKey: ['billing-my-subscriptions'] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal membatalkan langganan.') ?? 'Gagal membatalkan.',
      });
    },
  });

  if (!canSubscribeB2C) {
    return null;
  }

  const plans = plansQuery.data ?? [];
  const subs = subsQuery.data?.results ?? [];

  if (!plans.length && !subs.length) {
    return null;
  }

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        mb: 3,
        borderRadius: 3,
        border: '1px solid #dbeafe',
        bgcolor: '#f8faff',
      }}
    >
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
        <CardMembershipOutlinedIcon color="primary" />
        <Typography variant="h6" sx={{ fontWeight: 800 }}>
          Langganan Berkala B2C (Akses Latihan Berkelanjutan)
        </Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Aktifkan paket langganan bulanan/periodik untuk membuka akses paket simulasi publik selama
        masa berlaku aktif.
      </Typography>

      {feedback && (
        <Alert severity={feedback.severity} sx={{ mb: 2 }} onClose={() => setFeedback(null)}>
          {feedback.text}
        </Alert>
      )}

      {subs.length > 0 && (
        <Stack spacing={1.25} sx={{ mb: 2.5 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
            Status Langganan Saya
          </Typography>
          {subs.map((sub) => (
            <Card key={sub.id} variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={1.5}
                  sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
                >
                  <Box>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                        {sub.plan_name}
                      </Typography>
                      <Chip
                        size="small"
                        color={
                          sub.is_currently_active
                            ? 'success'
                            : sub.status === 'PENDING_PAYMENT'
                              ? 'warning'
                              : 'default'
                        }
                        label={sub.status_label}
                      />
                      <Chip size="small" variant="outlined" label={sub.invoice_number} />
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                      Total: <strong>{formatRupiah(sub.total_idr)}</strong>
                      {sub.ends_at
                        ? ` • Berlaku s.d. ${new Date(sub.ends_at).toLocaleDateString('id-ID')}`
                        : ''}
                    </Typography>
                  </Box>

                  {sub.status === 'PENDING_PAYMENT' && (
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: 'center' }}>
                      <TextField
                        size="small"
                        placeholder="No. referensi transfer"
                        value={transferRefs[sub.invoice_number] ?? sub.payment_reference ?? ''}
                        onChange={(e) =>
                          setTransferRefs((prev) => ({
                            ...prev,
                            [sub.invoice_number]: e.target.value,
                          }))
                        }
                      />
                      <Button
                        size="small"
                        variant="contained"
                        disabled={confirmMutation.isPending}
                        onClick={() => {
                          const ref = (transferRefs[sub.invoice_number] ?? '').trim();
                          if (!ref) return;
                          confirmMutation.mutate({ invoice: sub.invoice_number, reference: ref });
                        }}
                      >
                        Konfirmasi Transfer
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        disabled={cancelMutation.isPending}
                        onClick={() => setCancelInvoice(sub.invoice_number)}
                      >
                        Batal
                      </Button>
                    </Stack>
                  )}
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      {plans.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 2,
          }}
        >
          {plans.map((plan) => (
            <Card
              key={plan.id}
              variant="outlined"
              sx={{
                borderRadius: 2.5,
                borderColor: plan.is_featured ? '#0037b0' : '#e2e8f0',
                bgcolor: '#fff',
              }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                    {plan.name}
                  </Typography>
                  {plan.is_featured && <Chip size="small" color="primary" label="Populer" />}
                </Stack>
                <Typography variant="h5" sx={{ fontWeight: 900, color: '#0037b0' }}>
                  {formatRupiah(plan.price_idr)}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
                  {plan.billing_cycle_label} ({plan.duration_days} hari)
                </Typography>
                {plan.highlights.length > 0 && (
                  <Stack spacing={0.5} sx={{ mb: 2 }}>
                    {plan.highlights.map((h) => (
                      <Stack key={h} direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                        <CheckCircleOutlinedIcon sx={{ fontSize: 16, color: '#15803d' }} />
                        <Typography variant="caption">{h}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                )}
                <Button
                  fullWidth
                  variant={plan.is_featured ? 'contained' : 'outlined'}
                  disabled={checkoutMutation.isPending}
                  onClick={() => checkoutMutation.mutate(plan.id)}
                >
                  Berlangganan Sekarang
                </Button>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      <ConfirmDialog
        open={Boolean(cancelInvoice)}
        title="Batalkan Tagihan Langganan?"
        description={`Tagihan langganan ${cancelInvoice ?? ''} akan dibatalkan.`}
        confirmLabel="Ya, Batalkan"
        loading={cancelMutation.isPending}
        onClose={() => setCancelInvoice(null)}
        onConfirm={() => {
          if (cancelInvoice) {
            cancelMutation.mutate(cancelInvoice, {
              onSettled: () => setCancelInvoice(null),
            });
          }
        }}
      />
    </Paper>
  );
}
