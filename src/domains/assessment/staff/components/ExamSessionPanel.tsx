import { useState, type FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import LoadingState from '@/components/ui/LoadingState';
import { getApiErrorMessage } from '@/core/api/apiError';

import {
  createExamSession,
  listExamSessions,
  updateExamSession,
  type ExamSessionItem,
  type ExamSessionStatus,
} from '../api/staffApi';

const SESSION_STATUS_OPTIONS: { value: ExamSessionStatus; label: string }[] = [
  { value: 'SCHEDULED', label: 'Scheduled (Terjadwal)' },
  { value: 'OPEN', label: 'Open (Aktif / Terbuka)' },
  { value: 'CLOSED', label: 'Closed (Ditutup)' },
  { value: 'CANCELLED', label: 'Cancelled (Dibatalkan)' },
];

function sessionStatusColor(
  status: ExamSessionStatus,
): 'default' | 'info' | 'success' | 'error' {
  switch (status) {
    case 'OPEN':
      return 'success';
    case 'SCHEDULED':
      return 'info';
    case 'CANCELLED':
      return 'error';
    default:
      return 'default';
  }
}

function toDateTimeLocalValue(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function fromDateTimeLocalValue(val: string): string | null {
  const trimmed = val.trim();
  if (!trimmed) return null;
  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

interface ExamSessionPanelProps {
  examId: number;
  isAdmin: boolean;
  onFeedback: (feedback: { severity: 'success' | 'error'; text: string }) => void;
}

export default function ExamSessionPanel({
  examId,
  isAdmin,
  onFeedback,
}: ExamSessionPanelProps) {
  const queryClient = useQueryClient();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<ExamSessionItem | null>(null);
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [maxParticipants, setMaxParticipants] = useState(0);
  const [sessionStatus, setSessionStatus] = useState<ExamSessionStatus>('OPEN');
  const [dialogError, setDialogError] = useState<string | null>(null);

  const sessionsQuery = useQuery({
    queryKey: ['exam-sessions', examId],
    queryFn: () => listExamSessions(examId),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createExamSession(examId, {
        title: title.trim(),
        code: code.trim(),
        access_token: accessToken.trim(),
        starts_at: fromDateTimeLocalValue(startsAt),
        ends_at: fromDateTimeLocalValue(endsAt),
        max_participants: maxParticipants,
        session_status: sessionStatus,
      }),
    onSuccess: (created) => {
      setDialogOpen(false);
      setDialogError(null);
      queryClient.invalidateQueries({ queryKey: ['exam-sessions', examId] });
      onFeedback({
        severity: 'success',
        text: `Sesi ujian "${created.title}" (${created.code}) berhasil dibuat.`,
      });
    },
    onError: (err) => {
      setDialogError(getApiErrorMessage(err, 'Gagal membuat sesi ujian.') ?? 'Gagal membuat sesi.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      sessionId,
      payload,
    }: {
      sessionId: number;
      payload: Parameters<typeof updateExamSession>[1];
    }) => updateExamSession(sessionId, payload),
    onSuccess: (updated) => {
      setDialogOpen(false);
      setEditingSession(null);
      setDialogError(null);
      queryClient.invalidateQueries({ queryKey: ['exam-sessions', examId] });
      onFeedback({
        severity: 'success',
        text: `Sesi ujian ${updated.code} diperbarui (${updated.session_status_label || updated.session_status}).`,
      });
    },
    onError: (err) => {
      const msg = getApiErrorMessage(err, 'Gagal memperbarui sesi ujian.') ?? 'Gagal update sesi.';
      if (dialogOpen) {
        setDialogError(msg);
      } else {
        onFeedback({ severity: 'error', text: msg });
      }
    },
  });

  const openCreateDialog = () => {
    setEditingSession(null);
    setTitle('');
    setCode('');
    setAccessToken('');
    setStartsAt('');
    setEndsAt('');
    setMaxParticipants(0);
    setSessionStatus('OPEN');
    setDialogError(null);
    setDialogOpen(true);
  };

  const openEditDialog = (session: ExamSessionItem) => {
    setEditingSession(session);
    setTitle(session.title);
    setCode(session.code);
    setAccessToken(session.access_token ?? '');
    setStartsAt(toDateTimeLocalValue(session.starts_at));
    setEndsAt(toDateTimeLocalValue(session.ends_at));
    setMaxParticipants(session.max_participants);
    setSessionStatus(session.session_status);
    setDialogError(null);
    setDialogOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !code.trim()) return;
    setDialogError(null);
    if (editingSession) {
      updateMutation.mutate({
        sessionId: editingSession.id,
        payload: {
          title: title.trim(),
          code: code.trim(),
          access_token: accessToken.trim(),
          starts_at: fromDateTimeLocalValue(startsAt),
          ends_at: fromDateTimeLocalValue(endsAt),
          max_participants: maxParticipants,
          session_status: sessionStatus,
        },
      });
    } else {
      createMutation.mutate();
    }
  };

  const sessions = sessionsQuery.data ?? [];
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <Card sx={{ p: 3, borderRadius: 3 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 1.5, mb: 2 }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
            <EventNoteOutlinedIcon color="primary" />
            Jadwal &amp; Sesi Ujian (ExamSession)
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Atur gelombang ujian, jendela waktu, kuota peserta, dan token akses per sesi.
          </Typography>
        </Box>
        {isAdmin && (
          <Button
            variant="contained"
            size="small"
            startIcon={<AddOutlinedIcon />}
            onClick={openCreateDialog}
          >
            Buat Sesi Baru
          </Button>
        )}
      </Stack>

      {sessionsQuery.isLoading ? (
        <LoadingState message="Memuat sesi ujian..." />
      ) : sessionsQuery.isError ? (
        <Alert severity="error">Gagal memuat daftar sesi ujian.</Alert>
      ) : sessions.length === 0 ? (
        <Alert severity="info">
          Belum ada ExamSession terjadwal untuk exam ini. Peserta tetap bisa mengakses secara bebas
          selama exam aktif (kecuali jika dibatasi token).
        </Alert>
      ) : (
        <Stack spacing={1.5}>
          {sessions.map((session) => (
            <Card key={session.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 1 }}
              >
                <Box>
                  <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                      {session.title}
                    </Typography>
                    <Chip size="small" label={session.code} sx={{ fontFamily: 'monospace', fontWeight: 700 }} />
                    <Chip
                      size="small"
                      color={sessionStatusColor(session.session_status)}
                      label={session.session_status_label || session.session_status}
                    />
                    {session.requires_token && (
                      <Chip
                        size="small"
                        color="warning"
                        variant="outlined"
                        icon={<KeyOutlinedIcon sx={{ fontSize: 14 }} />}
                        label={session.access_token ? `Token: ${session.access_token}` : 'Perlu Token'}
                      />
                    )}
                  </Stack>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    Jadwal:{' '}
                    {session.starts_at ? new Date(session.starts_at).toLocaleString('id-ID') : 'Bebas'} —{' '}
                    {session.ends_at ? new Date(session.ends_at).toLocaleString('id-ID') : 'Tanpa batas'} • Kuota:{' '}
                    {session.max_participants > 0 ? `${session.max_participants} peserta` : 'Tidak dibatasi'}
                  </Typography>
                </Box>

                {isAdmin && (
                  <Stack direction="row" spacing={1} sx={{ flexShrink: 0, flexWrap: 'wrap' }}>
                    {session.session_status !== 'OPEN' && (
                      <Button
                        size="small"
                        variant="outlined"
                        color="success"
                        disabled={updateMutation.isPending}
                        onClick={() =>
                          updateMutation.mutate({
                            sessionId: session.id,
                            payload: { session_status: 'OPEN' },
                          })
                        }
                      >
                        Buka Sesi
                      </Button>
                    )}
                    {session.session_status === 'OPEN' && (
                      <Button
                        size="small"
                        variant="outlined"
                        color="warning"
                        disabled={updateMutation.isPending}
                        onClick={() =>
                          updateMutation.mutate({
                            sessionId: session.id,
                            payload: { session_status: 'CLOSED' },
                          })
                        }
                      >
                        Tutup Sesi
                      </Button>
                    )}
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<EditOutlinedIcon sx={{ fontSize: 15 }} />}
                      onClick={() => openEditDialog(session)}
                    >
                      Edit
                    </Button>
                  </Stack>
                )}
              </Stack>
            </Card>
          ))}
        </Stack>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => !isSubmitting && setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <Box component="form" onSubmit={handleSubmit}>
          <DialogTitle sx={{ fontWeight: 800 }}>
            {editingSession ? `Edit Sesi ${editingSession.code}` : 'Buat Sesi Ujian Baru'}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {dialogError && <Alert severity="error">{dialogError}</Alert>}
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <TextField
                  size="small"
                  label="Kode Sesi"
                  placeholder="Contoh: GEL-1-2026"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  disabled={isSubmitting}
                  fullWidth
                />
                <TextField
                  select
                  size="small"
                  label="Status Sesi"
                  value={sessionStatus}
                  onChange={(e) => setSessionStatus(e.target.value as ExamSessionStatus)}
                  disabled={isSubmitting}
                  fullWidth
                >
                  {SESSION_STATUS_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>
              <TextField
                size="small"
                label="Judul Sesi"
                placeholder="Contoh: Gelombang 1 Pagi (08.00 WIB)"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isSubmitting}
                fullWidth
              />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <TextField
                  size="small"
                  label="Token Akses Sesi (Opsional)"
                  placeholder="Contoh: SESI1-2026"
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  disabled={isSubmitting}
                  fullWidth
                />
                <TextField
                  size="small"
                  type="number"
                  label="Kuota Peserta (0 = bebas)"
                  value={maxParticipants}
                  onChange={(e) => setMaxParticipants(Math.max(0, Number(e.target.value) || 0))}
                  disabled={isSubmitting}
                  fullWidth
                />
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <TextField
                  size="small"
                  type="datetime-local"
                  label="Mulai Sesi (Opsional)"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                  disabled={isSubmitting}
                  slotProps={{ inputLabel: { shrink: true } }}
                  fullWidth
                />
                <TextField
                  size="small"
                  type="datetime-local"
                  label="Berakhir Sesi (Opsional)"
                  value={endsAt}
                  onChange={(e) => setEndsAt(e.target.value)}
                  disabled={isSubmitting}
                  slotProps={{ inputLabel: { shrink: true } }}
                  fullWidth
                />
              </Stack>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDialogOpen(false)} disabled={isSubmitting}>
              Batal
            </Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? 'Menyimpan...' : editingSession ? 'Simpan Perubahan' : 'Buat Sesi'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Card>
  );
}
