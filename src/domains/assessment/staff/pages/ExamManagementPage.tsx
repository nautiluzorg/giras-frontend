import { useState, type FormEvent } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  Divider,
  FormControlLabel,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import { getApiErrorMessage } from '@/core/api/apiError';
import { ADMIN_ROLES } from '@/core/auth/auth.types';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';
import { useExams } from '@/domains/assessment/exam/hooks/useExams';

import {
  createCTTAnalysisRun,
  createExam,
  createExamRevision,
  downloadExamScoresCsv,
  listExamRevisions,
  listQuestionVersions,
  publishExamRevision,
  type CTTAnalysisRun,
} from '../api/staffApi';

export default function ExamManagementPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const isAdmin = userHasAnyRole(user, ADMIN_ROLES);

  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState(60);
  const [selectedExamId, setSelectedExamId] = useState<number | null>(null);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<number[]>([]);
  const [cttReport, setCttReport] = useState<CTTAnalysisRun | null>(null);
  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [exportingCsv, setExportingCsv] = useState(false);

  const examsQuery = useExams();
  const selectedExam = examsQuery.data?.find((item) => item.id === selectedExamId) ?? null;
  const revisionsQuery = useQuery({
    queryKey: ['exam-revisions', selectedExamId],
    queryFn: () => listExamRevisions(selectedExamId!),
    enabled: Boolean(selectedExamId),
  });
  const publishedQuestionsQuery = useQuery({
    queryKey: ['published-question-versions'],
    queryFn: () => listQuestionVersions({ workflow_status: 'PUBLISHED' }),
  });

  const createExamMutation = useMutation({
    mutationFn: createExam,
    onSuccess: (exam) => {
      setTitle('');
      setSelectedExamId(exam.id);
      setFeedback({ severity: 'success', text: `Exam "${exam.title}" berhasil dibuat.` });
      queryClient.invalidateQueries({ queryKey: ['exams'] });
    },
    onError: (err) =>
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal membuat exam.') ?? 'Gagal.',
      }),
  });

  const createRevisionMutation = useMutation({
    mutationFn: (examId: number) => createExamRevision(examId),
    onSuccess: (rev) => {
      setFeedback({
        severity: 'success',
        text: `Draft Revision #${rev.revision_number} berhasil dibuat.`,
      });
      queryClient.invalidateQueries({ queryKey: ['exam-revisions', selectedExamId] });
    },
    onError: (err) =>
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal membuat revision.') ?? 'Gagal.',
      }),
  });

  const publishRevisionMutation = useMutation({
    mutationFn: (revisionId: number) =>
      publishExamRevision(
        revisionId,
        selectedQuestionIds.map((id) => ({ question_version_id: id, weight: '1.000' })),
      ),
    onSuccess: (rev) => {
      setSelectedQuestionIds([]);
      setFeedback({
        severity: 'success',
        text: `Revision #${rev.revision_number} berhasil di-PUBLISH dengan ${rev.item_count} snapshot soal!`,
      });
      queryClient.invalidateQueries({ queryKey: ['exam-revisions', selectedExamId] });
    },
    onError: (err) =>
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal publish revision.') ?? 'Gagal.',
      }),
  });

  const cttMutation = useMutation({
    mutationFn: (revisionId: number) => createCTTAnalysisRun(revisionId),
    onSuccess: (run) => {
      setCttReport(run);
      setFeedback({
        severity: 'success',
        text: `Analisis CTT selesai (${run.reliability?.method ?? 'CTT'}, sampel: ${run.sample_size} attempt).`,
      });
    },
    onError: (err) =>
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal menjalankan analisis CTT.') ?? 'Gagal.',
      }),
  });

  const handleCreateExam = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) return;
    createExamMutation.mutate({ title: title.trim(), duration });
  };

  const toggleQuestionId = (id: number) => {
    setSelectedQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleExportScoresCsv = async (revisionId?: number) => {
    if (!selectedExamId) return;
    setExportingCsv(true);
    try {
      await downloadExamScoresCsv(
        selectedExamId,
        selectedExam?.title ?? `exam-${selectedExamId}`,
        revisionId,
      );
      setFeedback({
        severity: 'success',
        text: 'File rekap nilai peserta (.csv Excel-ready) berhasil diunduh.',
      });
    } catch (err) {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal mengekspor rekap nilai CSV.') ?? 'Gagal export CSV.',
      });
    } finally {
      setExportingCsv(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Manajemen Exam, Snapshot Revision & Analisis CTT"
        description="Buat ujian, bekukan soal PUBLISHED ke dalam immutable snapshot revision, dan jalankan analisis psikometri CTT."
      />

      {feedback && (
        <Alert severity={feedback.severity} sx={{ mt: 2 }} onClose={() => setFeedback(null)}>
          {feedback.text}
        </Alert>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(300px, 360px) minmax(0, 1fr)' },
          gap: 3,
          mt: 3,
          alignItems: 'start',
        }}
      >
        <Stack spacing={2.5}>
          {isAdmin && (
            <Card sx={{ p: 2.5, borderRadius: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.5 }}>
                Buat Exam Baru
              </Typography>
              <Box component="form" onSubmit={handleCreateExam}>
                <Stack spacing={1.5}>
                  <TextField
                    size="small"
                    label="Judul Exam"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                  <TextField
                    size="small"
                    type="number"
                    label="Durasi (menit)"
                    required
                    value={duration}
                    onChange={(e) => setDuration(Math.max(1, Number(e.target.value) || 30))}
                  />
                  <Button type="submit" variant="contained" disabled={createExamMutation.isPending}>
                    Buat Exam
                  </Button>
                </Stack>
              </Box>
            </Card>
          )}

          <Card sx={{ p: 2, borderRadius: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.5 }}>
              Daftar Exam Aktif
            </Typography>
            {examsQuery.isLoading ? (
              <LoadingState message="Memuat exam..." />
            ) : !examsQuery.data?.length ? (
              <Alert severity="info">Belum ada exam aktif.</Alert>
            ) : (
              <Stack spacing={1}>
                {examsQuery.data.map((exam) => (
                  <Card
                    key={exam.id}
                    variant="outlined"
                    onClick={() => {
                      setSelectedExamId(exam.id);
                      setCttReport(null);
                    }}
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      cursor: 'pointer',
                      borderColor: selectedExamId === exam.id ? '#0037b0' : 'divider',
                      bgcolor: selectedExamId === exam.id ? '#eff4ff' : '#fff',
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {exam.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Exam #{exam.id} • {exam.duration} menit
                    </Typography>
                  </Card>
                ))}
              </Stack>
            )}
          </Card>
        </Stack>

        <Stack spacing={3}>
          <Card sx={{ p: 3, borderRadius: 3 }}>
            {!selectedExamId ? (
              <Alert severity="info">Pilih salah satu exam di sebelah kiri untuk mengelola revisi &amp; CTT.</Alert>
            ) : (
              <Stack spacing={2.5}>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 1.5 }}
                >
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    Assessment Revisions (Exam #{selectedExamId})
                  </Typography>
                  <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
                    <Button
                      variant="outlined"
                      color="success"
                      size="small"
                      startIcon={<DownloadOutlinedIcon />}
                      disabled={exportingCsv}
                      onClick={() => void handleExportScoresCsv()}
                    >
                      {exportingCsv ? 'Mengekspor...' : 'Export Rekap Nilai (CSV)'}
                    </Button>
                    {isAdmin && (
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => createRevisionMutation.mutate(selectedExamId)}
                        disabled={createRevisionMutation.isPending}
                      >
                        + Buat Draft Revision Baru
                      </Button>
                    )}
                  </Stack>
                </Stack>

                {revisionsQuery.isLoading ? (
                  <LoadingState message="Memuat revisions..." />
                ) : !revisionsQuery.data?.length ? (
                  <Alert severity="warning">Exam ini belum memiliki revision.</Alert>
                ) : (
                  <Stack spacing={1.5}>
                    {revisionsQuery.data.map((rev) => (
                      <Card key={rev.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                        <Stack
                          direction="row"
                          sx={{
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 1,
                          }}
                        >
                          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                              Revision #{rev.revision_number} (ID {rev.id})
                            </Typography>
                            <Chip
                              size="small"
                              label={rev.status}
                              color={
                                rev.status === 'PUBLISHED'
                                  ? 'success'
                                  : rev.status === 'DRAFT'
                                    ? 'warning'
                                    : 'default'
                              }
                            />
                            <Chip size="small" variant="outlined" label={`${rev.item_count} soal`} />
                          </Stack>

                          <Stack direction="row" spacing={1}>
                            {isAdmin && rev.status === 'DRAFT' && (
                              <Button
                                size="small"
                                variant="contained"
                                disabled={
                                  publishRevisionMutation.isPending ||
                                  selectedQuestionIds.length === 0
                                }
                                onClick={() => publishRevisionMutation.mutate(rev.id)}
                              >
                                Publish ({selectedQuestionIds.length} soal dipilih)
                              </Button>
                            )}
                            {isAdmin && rev.status === 'PUBLISHED' && (
                              <Button
                                size="small"
                                variant="outlined"
                                disabled={cttMutation.isPending}
                                onClick={() => cttMutation.mutate(rev.id)}
                              >
                                Jalankan Analisis CTT
                              </Button>
                            )}
                          </Stack>
                        </Stack>
                      </Card>
                    ))}
                  </Stack>
                )}

                {isAdmin && (
                  <>
                    <Divider />
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                      Pilih Soal PUBLISHED untuk Draft Revision ({selectedQuestionIds.length} dipilih)
                    </Typography>
                    {!publishedQuestionsQuery.data?.length ? (
                      <Alert severity="info">
                        Belum ada QuestionVersion berstatus PUBLISHED di bank soal.
                      </Alert>
                    ) : (
                      <Stack spacing={0.5} sx={{ maxHeight: 220, overflowY: 'auto' }}>
                        {publishedQuestionsQuery.data.map((qv) => (
                          <FormControlLabel
                            key={qv.id}
                            control={
                              <Checkbox
                                size="small"
                                checked={selectedQuestionIds.includes(qv.id)}
                                onChange={() => toggleQuestionId(qv.id)}
                              />
                            }
                            label={
                              <Typography variant="body2">
                                <strong>v#{qv.id}</strong> [{qv.question_type}] {qv.question_text}
                              </Typography>
                            }
                          />
                        ))}
                      </Stack>
                    )}
                  </>
                )}
              </Stack>
            )}
          </Card>

          {cttReport && (
            <Card sx={{ p: 3, borderRadius: 3 }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  Laporan Analisis CTT (Run #{cttReport.id})
                </Typography>
                <Chip
                  color="primary"
                  label={`${cttReport.reliability?.method ?? 'CTT'}: ${cttReport.reliability?.coefficient ?? 'N/A'}`}
                />
              </Stack>

              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>No</TableCell>
                    <TableCell align="right">Valid</TableCell>
                    <TableCell align="right">Benar</TableCell>
                    <TableCell align="right">Facility Index (p)</TableCell>
                    <TableCell align="right">Point-Biserial (rpb)</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {cttReport.item_statistics.map((stat) => (
                    <TableRow key={stat.id}>
                      <TableCell>Soal #{stat.question_order}</TableCell>
                      <TableCell align="right">{stat.valid_responses}</TableCell>
                      <TableCell align="right">{stat.correct_responses}</TableCell>
                      <TableCell align="right">{stat.facility_index ?? '-'}</TableCell>
                      <TableCell align="right">{stat.point_biserial ?? '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </Stack>
      </Box>
    </Box>
  );
}
