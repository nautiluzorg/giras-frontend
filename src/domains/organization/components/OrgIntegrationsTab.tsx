import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  FormControlLabel,
  FormGroup,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import WebhookOutlinedIcon from '@mui/icons-material/WebhookOutlined';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getApiErrorMessage } from '@/core/api/apiError';

import {
  createOrgAPIKey,
  createOrgWebhook,
  deleteOrgWebhook,
  listOrgAPIKeys,
  listOrgWebhookDeliveries,
  listOrgWebhooks,
  revokeOrgAPIKey,
  testPingOrgWebhook,
  type OrganizationAPIKeyCreated,
  type OrganizationWebhookCreated,
} from '../api/integrationApi';

const SCOPE_OPTIONS = [
  { value: 'results:read', label: 'Baca Hasil Ujian (results:read)' },
  { value: 'candidates:read', label: 'Baca Kandidat HR (candidates:read)' },
  { value: 'trainings:read', label: 'Baca Progres Training (trainings:read)' },
];

const EVENT_OPTIONS = [
  { value: 'attempt.submitted', label: 'Attempt Selesai (attempt.submitted)' },
  { value: 'certificate.issued', label: 'Sertifikat Internal Terbit (certificate.issued)' },
  { value: 'invitation.completed', label: 'Undangan Rekrutmen Selesai (invitation.completed)' },
];

interface OrgIntegrationsTabProps {
  orgId: number;
  canEdit: boolean;
}

export default function OrgIntegrationsTab({ orgId, canEdit }: OrgIntegrationsTabProps) {
  const queryClient = useQueryClient();

  const [keyName, setKeyName] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<string[]>(['results:read']);
  const [createdKey, setCreatedKey] = useState<OrganizationAPIKeyCreated | null>(null);

  const [hookName, setHookName] = useState('');
  const [hookUrl, setHookUrl] = useState('');
  const [selectedEvents, setSelectedEvents] = useState<string[]>(['attempt.submitted']);
  const [createdWebhook, setCreatedWebhook] = useState<OrganizationWebhookCreated | null>(null);
  const [selectedWebhookForLogs, setSelectedWebhookForLogs] = useState<number | null>(null);

  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; text: string } | null>(
    null,
  );

  const keysQuery = useQuery({
    queryKey: ['org-api-keys', orgId],
    queryFn: () => listOrgAPIKeys(orgId),
    enabled: canEdit,
  });

  const webhooksQuery = useQuery({
    queryKey: ['org-webhooks', orgId],
    queryFn: () => listOrgWebhooks(orgId),
    enabled: canEdit,
  });

  const deliveriesQuery = useQuery({
    queryKey: ['org-webhook-deliveries', orgId, selectedWebhookForLogs],
    queryFn: () => listOrgWebhookDeliveries(orgId, selectedWebhookForLogs!),
    enabled: canEdit && Boolean(selectedWebhookForLogs),
  });

  const createKeyMutation = useMutation({
    mutationFn: () => createOrgAPIKey(orgId, { name: keyName.trim(), scopes: selectedScopes }),
    onSuccess: (res) => {
      setCreatedKey(res);
      setKeyName('');
      setFeedback({ severity: 'success', text: 'API Key berhasil dibuat. Salin sekarang!' });
      queryClient.invalidateQueries({ queryKey: ['org-api-keys', orgId] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal membuat API Key.') ?? 'Gagal membuat API Key.',
      });
    },
  });

  const revokeKeyMutation = useMutation({
    mutationFn: (keyId: number) => revokeOrgAPIKey(orgId, keyId),
    onSuccess: () => {
      setFeedback({ severity: 'success', text: 'API Key berhasil dicabut.' });
      queryClient.invalidateQueries({ queryKey: ['org-api-keys', orgId] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal mencabut API Key.') ?? 'Gagal mencabut.',
      });
    },
  });

  const createWebhookMutation = useMutation({
    mutationFn: () =>
      createOrgWebhook(orgId, {
        name: hookName.trim(),
        target_url: hookUrl.trim(),
        events: selectedEvents,
      }),
    onSuccess: (res) => {
      setCreatedWebhook(res);
      setHookName('');
      setHookUrl('');
      setFeedback({
        severity: 'success',
        text: 'Webhook HTTPS terdaftar. Simpan signing_secret untuk verifikasi HMAC-SHA256.',
      });
      queryClient.invalidateQueries({ queryKey: ['org-webhooks', orgId] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal mendaftarkan webhook.') ?? 'Gagal mendaftarkan webhook.',
      });
    },
  });

  const deleteWebhookMutation = useMutation({
    mutationFn: (webhookId: number) => deleteOrgWebhook(orgId, webhookId),
    onSuccess: () => {
      setFeedback({ severity: 'success', text: 'Endpoint webhook dihapus.' });
      queryClient.invalidateQueries({ queryKey: ['org-webhooks', orgId] });
    },
  });

  const testPingMutation = useMutation({
    mutationFn: (webhookId: number) => testPingOrgWebhook(orgId, webhookId, true),
    onSuccess: (log) => {
      setSelectedWebhookForLogs(log.endpoint);
      setFeedback({
        severity: 'success',
        text: `Test Ping dry-run berhasil ditandatangani (${log.signature.slice(0, 22)}...).`,
      });
      queryClient.invalidateQueries({ queryKey: ['org-webhook-deliveries', orgId, log.endpoint] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal menjalankan test ping webhook.') ?? 'Test ping gagal.',
      });
    },
  });

  if (!canEdit) {
    return (
      <Alert severity="info">
        Pengelolaan API Key &amp; Webhook Eksternal hanya tersedia untuk Admin Institusi
        (ORG_ADMIN).
      </Alert>
    );
  }

  const toggleItem = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  return (
    <Stack spacing={3}>
      {feedback && (
        <Alert severity={feedback.severity} onClose={() => setFeedback(null)}>
          {feedback.text}
        </Alert>
      )}

      {/* API KEYS SECTION */}
      <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
            <KeyOutlinedIcon color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              Organization API Keys (HRIS / LMS Integration)
            </Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Kunci API disimpan sebagai hash SHA-256 dan hanya ditampilkan <strong>satu kali</strong>{' '}
            saat dibuat.
          </Typography>

          {createdKey && (
            <Alert
              severity="warning"
              sx={{ mb: 2 }}
              action={
                <Button
                  size="small"
                  startIcon={<ContentCopyOutlinedIcon />}
                  onClick={() => void navigator.clipboard?.writeText(createdKey.plain_key)}
                >
                  Salin Key
                </Button>
              }
            >
              <Typography variant="caption" sx={{ display: 'block', fontWeight: 700 }}>
                Salin API Key sekarang — tidak akan ditampilkan lagi:
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
                {createdKey.plain_key}
              </Typography>
            </Alert>
          )}

          <Stack spacing={1.5} sx={{ mb: 2.5 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                size="small"
                fullWidth
                label="Nama API Key"
                placeholder="mis. Sinkronisasi HRIS Produksi"
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
              />
              <Button
                variant="contained"
                disabled={!keyName.trim() || createKeyMutation.isPending}
                onClick={() => createKeyMutation.mutate()}
                sx={{ flexShrink: 0 }}
              >
                + Buat API Key
              </Button>
            </Stack>
            <FormGroup row>
              {SCOPE_OPTIONS.map((opt) => (
                <FormControlLabel
                  key={opt.value}
                  control={
                    <Checkbox
                      size="small"
                      checked={selectedScopes.includes(opt.value)}
                      onChange={() => toggleItem(selectedScopes, opt.value, setSelectedScopes)}
                    />
                  }
                  label={<Typography variant="caption">{opt.label}</Typography>}
                />
              ))}
            </FormGroup>
          </Stack>

          <Stack spacing={1}>
            {keysQuery.isLoading ? (
              <Alert severity="info">Memuat daftar API Key...</Alert>
            ) : keysQuery.isError ? (
              <Alert severity="error">Gagal memuat daftar API Key organisasi.</Alert>
            ) : (keysQuery.data ?? []).length === 0 ? (
              <Alert severity="info">Belum ada API Key yang dibuat untuk organisasi ini.</Alert>
            ) : (
              (keysQuery.data ?? []).map((key) => (
                <Paper
                  key={key.id}
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 1.5,
                    flexWrap: 'wrap',
                  }}
                >
                  <Box>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}>
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>
                        {key.name}
                      </Typography>
                      <Chip size="small" label={`${key.key_prefix}***`} sx={{ fontFamily: 'monospace' }} />
                      <Chip
                        size="small"
                        color={key.is_active ? 'success' : 'default'}
                        label={key.is_active ? 'Aktif' : 'Dicabut'}
                      />
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                      Scopes: {(key.scopes ?? []).join(', ') || '-'}
                    </Typography>
                  </Box>
                  {key.is_active && (
                    <Button
                      size="small"
                      color="error"
                      variant="outlined"
                      disabled={revokeKeyMutation.isPending}
                      onClick={() => revokeKeyMutation.mutate(key.id)}
                    >
                      Cabut Key
                    </Button>
                  )}
                </Paper>
              ))
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* WEBHOOKS SECTION */}
      <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
            <WebhookOutlinedIcon color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              Outbound Webhooks (HTTPS + Signed HMAC-SHA256)
            </Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Endpoint wajib menggunakan protokol HTTPS publik (alamat lokal/internal diblokir otomatis
            untuk pencegahan SSRF).
          </Typography>

          {createdWebhook && (
            <Alert
              severity="warning"
              sx={{ mb: 2 }}
              action={
                <Button
                  size="small"
                  startIcon={<ContentCopyOutlinedIcon />}
                  onClick={() => void navigator.clipboard?.writeText(createdWebhook.signing_secret)}
                >
                  Salin Secret
                </Button>
              }
            >
              <Typography variant="caption" sx={{ display: 'block', fontWeight: 700 }}>
                Simpan Signing Secret (header X-GIRAS-Signature) — ditampilkan satu kali:
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
                {createdWebhook.signing_secret}
              </Typography>
            </Alert>
          )}

          <Stack spacing={1.5} sx={{ mb: 2.5 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                size="small"
                label="Nama Webhook"
                value={hookName}
                onChange={(e) => setHookName(e.target.value)}
                sx={{ minWidth: { sm: 200 } }}
              />
              <TextField
                size="small"
                fullWidth
                label="Target URL (Wajib HTTPS)"
                placeholder="https://hooks.perusahaan.co.id/giras"
                value={hookUrl}
                onChange={(e) => setHookUrl(e.target.value)}
              />
              <Button
                variant="contained"
                disabled={!hookName.trim() || !hookUrl.trim() || createWebhookMutation.isPending}
                onClick={() => createWebhookMutation.mutate()}
                sx={{ flexShrink: 0 }}
              >
                + Tambah Webhook
              </Button>
            </Stack>
            <FormGroup row>
              {EVENT_OPTIONS.map((ev) => (
                <FormControlLabel
                  key={ev.value}
                  control={
                    <Checkbox
                      size="small"
                      checked={selectedEvents.includes(ev.value)}
                      onChange={() => toggleItem(selectedEvents, ev.value, setSelectedEvents)}
                    />
                  }
                  label={<Typography variant="caption">{ev.label}</Typography>}
                />
              ))}
            </FormGroup>
          </Stack>

          <Stack spacing={1.25}>
            {webhooksQuery.isLoading ? (
              <Alert severity="info">Memuat daftar endpoint webhook...</Alert>
            ) : webhooksQuery.isError ? (
              <Alert severity="error">Gagal memuat daftar endpoint webhook organisasi.</Alert>
            ) : (webhooksQuery.data ?? []).length === 0 ? (
              <Alert severity="info">Belum ada endpoint webhook yang terdaftar.</Alert>
            ) : (
              (webhooksQuery.data ?? []).map((ep) => (
                <Paper key={ep.id} variant="outlined" sx={{ p: 1.75, borderRadius: 2 }}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                    sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>
                        {ep.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ wordBreak: 'break-all' }}>
                        {ep.target_url}
                      </Typography>
                      <Stack direction="row" spacing={0.5} sx={{ mt: 0.5, flexWrap: 'wrap', gap: 0.5 }}>
                        {ep.events.map((ev) => (
                          <Chip key={ev} size="small" variant="outlined" label={ev} />
                        ))}
                      </Stack>
                    </Box>
                    <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<SendOutlinedIcon />}
                        disabled={testPingMutation.isPending}
                        onClick={() => testPingMutation.mutate(ep.id)}
                      >
                        Uji Ping
                      </Button>
                      <Button
                        size="small"
                        onClick={() =>
                          setSelectedWebhookForLogs(selectedWebhookForLogs === ep.id ? null : ep.id)
                        }
                      >
                        Log
                      </Button>
                      <IconButton
                        size="small"
                        color="error"
                        aria-label={`Hapus webhook ${ep.name}`}
                        onClick={() => deleteWebhookMutation.mutate(ep.id)}
                      >
                        <DeleteOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  </Stack>

                  {selectedWebhookForLogs === ep.id && (
                    <Box sx={{ mt: 1.5, pt: 1.5, borderTop: '1px dashed #cbd5e1' }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 0.75 }}>
                        Riwayat Pengiriman Terbaru:
                      </Typography>
                      {(deliveriesQuery.data?.results ?? []).length === 0 ? (
                        <Typography variant="caption" color="text.secondary">
                          Belum ada log pengiriman.
                        </Typography>
                      ) : (
                        <Stack spacing={0.5}>
                          {(deliveriesQuery.data?.results ?? []).slice(0, 5).map((log) => (
                            <Typography key={log.id} variant="caption" sx={{ fontFamily: 'monospace' }}>
                              [{log.status}] {log.event_type} (HTTP {log.http_status_code ?? '-'}) •{' '}
                              {log.signature.slice(0, 20)}...
                            </Typography>
                          ))}
                        </Stack>
                      )}
                    </Box>
                  )}
                </Paper>
              ))
            )}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
