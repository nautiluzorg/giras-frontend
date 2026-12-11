import { useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import PublishOutlinedIcon from '@mui/icons-material/PublishOutlined';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import LoadingState from '@/components/ui/LoadingState';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';

import {
  createOrgExamRevision,
  listOrgExamRevisions,
  listOrgQuestions,
  publishOrgExamRevision,
} from '../api/organizationApi';
import type { OrgAssessmentRevisionRecord, OrgExamRecord } from '../types/organization.types';

interface OrgExamRevisionsDialogProps {
  open: boolean;
  orgId: number;
  exam: OrgExamRecord | null;
  canEdit: boolean;
  onClose: () => void;
}

export default function OrgExamRevisionsDialog({
  open,
  orgId,
  exam,
  canEdit,
  onClose,
}: OrgExamRevisionsDialogProps) {
  const queryClient = useQueryClient();
  const [selectedRevision, setSelectedRevision] = useState<OrgAssessmentRevisionRecord | null>(null);
  const [includePlatform, setIncludePlatform] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [selectedVersionIds, setSelectedVersionIds] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; text: string } | null>(
    null,
  );

  const revisionsQuery = useQuery({
    queryKey: ['org-exam-revisions', orgId, exam?.id],
    queryFn: () => listOrgExamRevisions(orgId, exam!.id),
    enabled: open && Boolean(exam?.id),
  });

  const publishedQuestionsQuery = useQuery({
    queryKey: ['org-published-questions-picker', orgId, includePlatform, debouncedSearch],
    queryFn: () =>
      listOrgQuestions(orgId, {
        include_platform: includePlatform,
        workflow_status: 'PUBLISHED',
        search: debouncedSearch || undefined,
        page: 1,
        page_size: 50,
      }),
    enabled: open && Boolean(selectedRevision),
  });

  const createDraftMutation = useMutation({
    mutationFn: () => createOrgExamRevision(orgId, exam!.id),
    onSuccess: (rev) => {
      setSelectedRevision(rev);
      setSelectedVersionIds([]);
      setFeedback({
        severity: 'success',
        text: `Draft revisi #${rev.revision_number} dibuat. Pilih soal terbit lalu klik Publikasikan.`,
      });
      void queryClient.invalidateQueries({ queryKey: ['org-exam-revisions', orgId, exam?.id] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal membuat draft revisi.') ?? 'Gagal.',
      });
    },
  });

  const publishMutation = useMutation({
    mutationFn: () =>
      publishOrgExamRevision(orgId, selectedRevision!.id, {
        items: selectedVersionIds.map((id) => ({ question_version_id: id, weight: '1' })),
        retire_previous: true,
      }),
    onSuccess: (pub) => {
      setSelectedRevision(null);
      setSelectedVersionIds([]);
      setFeedback({
        severity: 'success',
        text: `Revisi #${pub.revision_number} berhasil dipublikasikan (${pub.item_count} soal).`,
      });
      void queryClient.invalidateQueries({ queryKey: ['org-exam-revisions', orgId, exam?.id] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal memublikasikan revisi.') ?? 'Publikasi gagal.',
      });
    },
  });

  const toggleQuestion = (versionId: number) => {
    setSelectedVersionIds((prev) =>
      prev.includes(versionId) ? prev.filter((id) => id !== versionId) : [...prev, versionId],
    );
  };

  const handleClose = () => {
    setSelectedRevision(null);
    setSelectedVersionIds([]);
    setFeedback(null);
    onClose();
  };

  const revisions = revisionsQuery.data ?? [];
  const availableQuestions = publishedQuestionsQuery.data?.results ?? [];

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>
        Revisi &amp; Paket Soal: {exam?.title}
      </DialogTitle>
      <DialogContent dividers>
        <Stack sx={{ gap: 2.5 }}>
          {feedback && <Alert severity={feedback.severity}>{feedback.text}</Alert>}

          {canEdit && (
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Setiap publikasi membekukan snapshot soal sehingga riwayat attempt siswa lama tetap utuh.
              </Typography>
              <Button
                variant="contained"
                size="small"
                startIcon={<AddOutlinedIcon />}
                disabled={createDraftMutation.isPending}
                onClick={() => createDraftMutation.mutate()}
                sx={{ whiteSpace: 'nowrap' }}
              >
                Buat Draft Revisi
              </Button>
            </Stack>
          )}

          {revisionsQuery.isLoading ? (
            <LoadingState message="Memuat revisi ujian..." />
          ) : revisions.length === 0 ? (
            <Alert severity="info">
              Belum ada revisi soal. Buat draft revisi lalu pilih soal terbit untuk mengaktifkan ujian ini.
            </Alert>
          ) : (
            <Box sx={{ overflowX: 'auto', border: '1px solid #e5eeff', borderRadius: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Revisi</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="center">Jumlah Soal</TableCell>
                    <TableCell>Dipublikasikan</TableCell>
                    {canEdit && <TableCell align="right">Aksi</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {revisions.map((rev) => (
                    <TableRow key={rev.id}>
                      <TableCell sx={{ fontWeight: 700 }}>Revisi #{rev.revision_number}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          color={
                            rev.status === 'PUBLISHED'
                              ? 'success'
                              : rev.status === 'DRAFT'
                                ? 'warning'
                                : 'default'
                          }
                          label={rev.status}
                        />
                      </TableCell>
                      <TableCell align="center">{rev.item_count}</TableCell>
                      <TableCell>
                        {rev.published_at
                          ? new Date(rev.published_at).toLocaleString('id-ID')
                          : '-'}
                      </TableCell>
                      {canEdit && (
                        <TableCell align="right">
                          {rev.status === 'DRAFT' && (
                            <Button
                              size="small"
                              variant={selectedRevision?.id === rev.id ? 'contained' : 'outlined'}
                              onClick={() => {
                                setSelectedRevision(rev);
                                setSelectedVersionIds([]);
                              }}
                            >
                              Pilih Soal &amp; Terbitkan
                            </Button>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}

          {selectedRevision && canEdit && (
            <Box
              sx={{
                p: 2,
                borderRadius: 2.5,
                bgcolor: '#f8fafc',
                border: '1px solid #cbd5e1',
              }}
            >
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 1, mb: 1.5 }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                  Pilih Soal Terbit (PUBLISHED) untuk Draft Revisi #{selectedRevision.revision_number}
                </Typography>
                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={includePlatform}
                      onChange={(event) => setIncludePlatform(event.target.checked)}
                    />
                  }
                  label={<Typography variant="caption">Sertakan Bank Global</Typography>}
                />
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 1.5 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Cari kode atau teks soal PUBLISHED..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<PublishOutlinedIcon />}
                  disabled={selectedVersionIds.length === 0 || publishMutation.isPending}
                  onClick={() => publishMutation.mutate()}
                  sx={{ whiteSpace: 'nowrap' }}
                >
                  {publishMutation.isPending
                    ? 'Memublikasikan...'
                    : `Publikasikan (${selectedVersionIds.length} Soal)`}
                </Button>
              </Stack>

              <Box
                sx={{
                  maxHeight: 220,
                  overflowY: 'auto',
                  bgcolor: '#fff',
                  borderRadius: 2,
                  border: '1px solid #e2e8f0',
                }}
              >
                {publishedQuestionsQuery.isLoading ? (
                  <Box sx={{ p: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                      Memuat daftar soal PUBLISHED...
                    </Typography>
                  </Box>
                ) : availableQuestions.length === 0 ? (
                  <Box sx={{ p: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                      Tidak ditemukan soal berstatus PUBLISHED. Publikasikan soal dulu di menu Bank Soal Institusi.
                    </Typography>
                  </Box>
                ) : (
                  <List dense disablePadding>
                    {availableQuestions.map((q) => {
                      const checked = selectedVersionIds.includes(q.id);
                      return (
                        <ListItem key={q.id} disablePadding divider>
                          <ListItemButton onClick={() => toggleQuestion(q.id)} dense>
                            <ListItemIcon sx={{ minWidth: 34 }}>
                              <Checkbox edge="start" checked={checked} size="small" tabIndex={-1} />
                            </ListItemIcon>
                            <ListItemText
                              primary={`${q.question_code} (${q.question_type}) — ${q.question_text.slice(0, 90)}`}
                              secondary={
                                q.visibility === 'PLATFORM_PUBLIC'
                                  ? 'Sumber: Bank Global GIRAS (Read-Only)'
                                  : 'Sumber: Bank Soal Institusi'
                              }
                            />
                          </ListItemButton>
                        </ListItem>
                      );
                    })}
                  </List>
                )}
              </Box>
            </Box>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose}>Tutup</Button>
      </DialogActions>
    </Dialog>
  );
}
