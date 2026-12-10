import { useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';

import type { Exam } from '../types/exam.types';

interface StartExamDialogProps {
  open: boolean;
  exam: Exam | null;
  mode: 'token' | 'resume';
  activeAttemptId?: number | null;
  conflictMessage?: string | null;
  errorMessage?: string | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmitToken: (accessToken: string) => void;
  onResumeAttempt: (accessToken?: string) => void;
}

export default function StartExamDialog({
  open,
  exam,
  mode,
  activeAttemptId,
  conflictMessage,
  errorMessage,
  isSubmitting = false,
  onClose,
  onSubmitToken,
  onResumeAttempt,
}: StartExamDialogProps) {
  const [token, setToken] = useState('');

  const handleClose = () => {
    if (isSubmitting) return;
    setToken('');
    onClose();
  };

  const handleTokenSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = token.trim();
    if (!cleaned || isSubmitting) return;
    onSubmitToken(cleaned);
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs">
      {mode === 'token' ? (
        <form onSubmit={handleTokenSubmit}>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800 }}>
            <KeyOutlinedIcon color="primary" />
            Masukkan Token Akses
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 0.5 }}>
              <Typography variant="body2" color="text.secondary">
                Paket <strong>{exam?.title}</strong> memerlukan token sesi ujian dari panitia atau
                pengawas sebelum Anda dapat memulai.
              </Typography>
              {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
              <TextField
                autoFocus
                fullWidth
                required
                label="Token Akses Ujian"
                placeholder="Contoh: TRYOUT-2026"
                value={token}
                onChange={(event) => setToken(event.target.value)}
                disabled={isSubmitting}
                slotProps={{
                  htmlInput: {
                    autoComplete: 'off',
                    spellCheck: false,
                  },
                }}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={handleClose} disabled={isSubmitting}>
              Batal
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={!token.trim() || isSubmitting}
            >
              {isSubmitting ? 'Memverifikasi...' : 'Mulai Tryout'}
            </Button>
          </DialogActions>
        </form>
      ) : (
        <>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800 }}>
            <PlayArrowOutlinedIcon color="primary" />
            Lanjutkan Pengerjaan Aktif?
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 0.5 }}>
              <Alert severity="info">
                {conflictMessage ||
                  'Anda masih memiliki attempt yang sedang berlangsung untuk paket ini.'}
              </Alert>
              <Typography variant="body2" color="text.secondary">
                Paket: <strong>{exam?.title}</strong>
                {activeAttemptId ? ` (Attempt #${activeAttemptId})` : ''}. Jawaban yang sebelumnya
                tersimpan dan sisa waktu Anda tetap terjaga.
              </Typography>
              {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={handleClose} disabled={isSubmitting}>
              Batal
            </Button>
            <Button
              variant="contained"
              onClick={() => onResumeAttempt(token.trim() || undefined)}
              disabled={isSubmitting}
              startIcon={<PlayArrowOutlinedIcon />}
            >
              {isSubmitting ? 'Membuka...' : 'Lanjutkan Attempt Aktif'}
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
