import { useState } from 'react';

import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import { getApiErrorMessage } from '@/core/api/apiError';
import type { OrgExamRecord } from '@/domains/organization/types/organization.types';

import { createRequisitionInvitations } from '../api/corporateApi';
import type {
  AssessmentInvitationRecord,
  CandidateApplicationRecord,
  RecruitmentStageRecord,
} from '../types/corporate.types';

interface CreateInvitationDialogProps {
  open: boolean;
  orgId: number;
  requisitionId: number;
  stages: RecruitmentStageRecord[];
  exams: OrgExamRecord[];
  selectedCandidates: CandidateApplicationRecord[];
  onClose: () => void;
  onCreated: (created: AssessmentInvitationRecord[]) => void;
}

export default function CreateInvitationDialog({
  open,
  orgId,
  requisitionId,
  stages,
  exams,
  selectedCandidates,
  onClose,
  onCreated,
}: CreateInvitationDialogProps) {
  const cbtStages = stages.filter(
    (s) => s.stage_type === 'CBT_EXAM' || s.stage_type === 'TECHNICAL_CASE',
  );
  const defaultStageId = cbtStages[0]?.id ?? stages[0]?.id ?? '';

  const [stageId, setStageId] = useState<number | ''>(defaultStageId);
  const [examId, setExamId] = useState<number | ''>('');
  const [expiresInHours, setExpiresInHours] = useState('72');
  const [maxUses, setMaxUses] = useState('1');
  const [notes, setNotes] = useState('');
  const [sendEmail, setSendEmail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const selectedStage = stages.find((s) => s.id === stageId);
  const effectiveExamId = examId || selectedStage?.exam || '';

  const handleClose = () => {
    setError('');
    setNotes('');
    onClose();
  };

  const handleSubmit = async () => {
    if (!stageId) {
      setError('Pilih tahapan seleksi terlebih dahulu.');
      return;
    }
    if (!effectiveExamId) {
      setError('Pilih paket ujian (Exam) untuk undangan ini.');
      return;
    }
    if (selectedCandidates.length === 0) {
      setError('Pilih minimal satu kandidat terlebih dahulu.');
      return;
    }

    const hours = Number(expiresInHours);
    const uses = Number(maxUses);
    if (!Number.isFinite(hours) || hours < 1) {
      setError('Durasi kedaluwarsa minimal 1 jam.');
      return;
    }
    if (!Number.isFinite(uses) || uses < 1) {
      setError('Maksimal penggunaan tautan minimal 1.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const created = await createRequisitionInvitations(orgId, requisitionId, {
        stage_id: Number(stageId),
        application_ids: selectedCandidates.map((c) => c.id),
        exam_id: Number(effectiveExamId),
        expires_in_hours: Math.round(hours),
        max_uses: Math.round(uses),
        notes: notes.trim(),
        send_email: sendEmail,
      });
      onCreated(created);
      handleClose();
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Gagal membuat undangan asesmen privat.') ??
          'Gagal membuat undangan asesmen privat.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 800 }}>
        Buat Undangan Asesmen Privat ({selectedCandidates.length} Kandidat)
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} sx={{ mt: 0.5 }}>
          <Alert severity="info">
            Setiap kandidat akan menerima tautan privat unik (<code>/invite/&lt;token&gt;</code>)
            yang terisolasi dari portal internal organisasi.
          </Alert>

          <Typography variant="body2" color="text.secondary">
            Kandidat terpilih:{' '}
            <strong>
              {selectedCandidates
                .slice(0, 4)
                .map((c) => c.full_name)
                .join(', ')}
              {selectedCandidates.length > 4
                ? ` (+${selectedCandidates.length - 4} lainnya)`
                : ''}
            </strong>
          </Typography>

          <TextField
            select
            label="Tahapan Seleksi"
            value={stageId}
            onChange={(e) => {
              const nextId = Number(e.target.value);
              setStageId(nextId);
              const nextStage = stages.find((s) => s.id === nextId);
              setExamId(nextStage?.exam ?? '');
            }}
            fullWidth
            required
          >
            {stages.map((s) => (
              <MenuItem key={s.id} value={s.id}>
                Tahap {s.stage_order}: {s.name} ({s.stage_type_label})
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Paket Ujian (Exam)"
            value={effectiveExamId}
            onChange={(e) => setExamId(e.target.value ? Number(e.target.value) : '')}
            fullWidth
            required
            helperText="Otomatis mengikuti exam tahapan bila sudah ditautkan, atau pilih override."
          >
            <MenuItem value="">-- Pilih Ujian --</MenuItem>
            {exams.map((ex) => (
              <MenuItem key={ex.id} value={ex.id}>
                #{ex.id} {ex.title} ({ex.duration} mnt)
              </MenuItem>
            ))}
          </TextField>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Masa Berlaku (Jam)"
              type="number"
              value={expiresInHours}
              onChange={(e) => setExpiresInHours(e.target.value)}
              fullWidth
              slotProps={{ htmlInput: { min: 1, max: 720 } }}
            />
            <TextField
              label="Maks. Penggunaan Link"
              type="number"
              value={maxUses}
              onChange={(e) => setMaxUses(e.target.value)}
              fullWidth
              slotProps={{ htmlInput: { min: 1, max: 10 } }}
            />
          </Stack>

          <TextField
            label="Catatan Internal Undangan (Opsional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            multiline
            rows={2}
            fullWidth
          />

          <FormControlLabel
            control={
              <Checkbox checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />
            }
            label="Kirim tautan undangan ke email kandidat sekarang"
          />

          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} color="inherit">
          Batal
        </Button>
        <Button variant="contained" onClick={handleSubmit} disabled={submitting}>
          {submitting ? 'Membuat Undangan...' : 'Buat Undangan Privat'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
