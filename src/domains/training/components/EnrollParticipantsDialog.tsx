import { useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import { getApiErrorMessage } from '@/core/api/apiError';
import type {
  ClassGroupRecord,
  OrganizationMemberRecord,
} from '@/domains/organization/types/organization.types';

import { enrollTrainingParticipants } from '../api/trainingApi';

interface EnrollParticipantsDialogProps {
  open: boolean;
  orgId: number;
  programId: number;
  programCode: string;
  classGroups: ClassGroupRecord[];
  members: OrganizationMemberRecord[];
  onClose: () => void;
  onEnrolled: (createdCount: number, skippedCount: number) => void;
}

export default function EnrollParticipantsDialog({
  open,
  orgId,
  programId,
  programCode,
  classGroups,
  members,
  onClose,
  onEnrolled,
}: EnrollParticipantsDialogProps) {
  const [classGroupId, setClassGroupId] = useState<number | ''>('');
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const [participantLevel, setParticipantLevel] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const activeMembers = members.filter((m) => m.is_active);

  const toggleUser = (userId: number) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    );
  };

  const handleClose = () => {
    setClassGroupId('');
    setSelectedUserIds([]);
    setParticipantLevel('');
    setNotes('');
    setError('');
    onClose();
  };

  const handleSubmit = async () => {
    if (!classGroupId && selectedUserIds.length === 0) {
      setError('Pilih minimal satu kelas/batch atau satu anggota organisasi.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const result = await enrollTrainingParticipants(orgId, programId, {
        class_group: classGroupId ? Number(classGroupId) : null,
        user_ids: selectedUserIds,
        participant_level: participantLevel.trim(),
        notes: notes.trim(),
      });
      onEnrolled(result.created_count, result.skipped_count);
      handleClose();
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Gagal mendaftarkan peserta ke program pelatihan.') ??
          'Gagal mendaftarkan peserta ke program pelatihan.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 800 }}>
        Daftarkan Peserta Pelatihan &bull; {programCode}
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} sx={{ mt: 0.5 }}>
          <Alert severity="info">
            Anda dapat mendaftarkan seluruh anggota aktif dari sebuah <strong>Kelas/Batch</strong>,
            memilih anggota secara manual, atau menggabungkan keduanya. Peserta yang sudah terdaftar
            akan dilewati otomatis.
          </Alert>

          <TextField
            select
            label="Pilih Kelas / Batch (Opsional)"
            value={classGroupId}
            onChange={(e) => setClassGroupId(e.target.value ? Number(e.target.value) : '')}
            fullWidth
          >
            <MenuItem value="">-- Tidak menggunakan batch --</MenuItem>
            {classGroups.map((cg) => (
              <MenuItem key={cg.id} value={cg.id}>
                {cg.code} — {cg.name} ({cg.member_count} anggota)
              </MenuItem>
            ))}
          </TextField>

          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.75 }}>
              Pilih Anggota Organisasi ({selectedUserIds.length} dipilih)
            </Typography>
            <Box
              sx={{
                maxHeight: 200,
                overflowY: 'auto',
                border: '1px solid #e2e8f0',
                borderRadius: 2,
              }}
            >
              {activeMembers.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
                  Belum ada anggota aktif pada organisasi ini.
                </Typography>
              ) : (
                <List dense disablePadding>
                  {activeMembers.map((member) => (
                    <ListItemButton key={member.id} onClick={() => toggleUser(member.user)}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <Checkbox
                          edge="start"
                          size="small"
                          checked={selectedUserIds.includes(member.user)}
                          tabIndex={-1}
                        />
                      </ListItemIcon>
                      <ListItemText
                        primary={member.full_name || member.username}
                        secondary={`${member.email} • ${member.role_label}`}
                      />
                    </ListItemButton>
                  ))}
                </List>
              )}
            </Box>
          </Box>

          <TextField
            label="Level Penempatan Peserta (Opsional)"
            value={participantLevel}
            onChange={(e) => setParticipantLevel(e.target.value)}
            placeholder="Mis. Pemula, Menengah, N5, Batch 1"
            fullWidth
          />

          <TextField
            label="Catatan Pendaftaran (Opsional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            fullWidth
          />

          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} color="inherit">
          Batal
        </Button>
        <Button variant="contained" onClick={handleSubmit} disabled={submitting}>
          {submitting ? 'Mendaftarkan...' : 'Daftarkan Peserta'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
