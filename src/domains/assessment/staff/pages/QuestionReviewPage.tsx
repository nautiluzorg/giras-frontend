import { useState, type FormEvent } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import LoadingState from '@/components/ui/LoadingState';
import MathText from '@/components/ui/MathText';
import PageHeader from '@/components/ui/PageHeader';
import { getApiErrorMessage } from '@/core/api/apiError';
import { AUTHOR_ROLES, REVIEWER_ROLES } from '@/core/auth/auth.types';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';

import {
  branchQuestionVersion,
  createManualQuestion,
  downloadQuestionImportTemplate,
  getQuestionVersion,
  importQuestionsFile,
  listQuestionVersions,
  publishQuestionVersion,
  retireQuestionVersion,
  reviewQuestionVersion,
  submitVersionForReview,
  uploadQuestionImage,
  type BulkImportResult,
  type Difficulty,
  type ReviewDecision,
  type WorkflowStatus,
} from '../api/staffApi';

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Semua Status' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PENDING_REVIEW', label: 'Pending Review' },
  { value: 'REVISION_REQUIRED', label: 'Revision Required' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'RETIRED', label: 'Retired' },
];

export default function QuestionReviewPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const canAuthor = userHasAnyRole(user, AUTHOR_ROLES);
  const canReview = userHasAnyRole(user, REVIEWER_ROLES);

  const [statusFilter, setStatusFilter] = useState('');
  const [aiOnly, setAiOnly] = useState(false);
  const [selectedVersionId, setSelectedVersionId] = useState<number | null>(null);
  const [actionMessage, setActionMessage] = useState<{
    severity: 'success' | 'error';
    text: string;
  } | null>(null);

  // Review form state
  const [decision, setDecision] = useState<ReviewDecision>('APPROVED');
  const [reviewComments, setReviewComments] = useState('');
  const [contentScore, setContentScore] = useState(5);
  const [keyScore, setKeyScore] = useState(5);

  // Manual create modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newText, setNewText] = useState('');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [newDifficulty, setNewDifficulty] = useState<Difficulty>('MEDIUM');
  const [newExplanation, setNewExplanation] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIndex, setCorrectIndex] = useState(0);

  // Bulk CSV/Excel import modal state
  const [importOpen, setImportOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importAutoPublish, setImportAutoPublish] = useState(false);
  const [importResult, setImportResult] = useState<BulkImportResult | null>(null);
  const [importError, setImportError] = useState('');
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);

  const versionsQuery = useQuery({
    queryKey: ['staff-question-versions', statusFilter, aiOnly],
    queryFn: () =>
      listQuestionVersions({
        workflow_status: statusFilter || undefined,
        is_ai_generated: aiOnly ? true : undefined,
      }),
  });

  const detailQuery = useQuery({
    queryKey: ['staff-question-version-detail', selectedVersionId],
    queryFn: () => getQuestionVersion(selectedVersionId!),
    enabled: Boolean(selectedVersionId),
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['staff-question-versions'] });
    if (selectedVersionId) {
      queryClient.invalidateQueries({
        queryKey: ['staff-question-version-detail', selectedVersionId],
      });
    }
  };

  const createMutation = useMutation({
    mutationFn: createManualQuestion,
    onSuccess: (created) => {
      setCreateOpen(false);
      setNewText('');
      setNewMediaUrl('');
      setNewExplanation('');
      setOptA('');
      setOptB('');
      setOptC('');
      setOptD('');
      setSelectedVersionId(created.id);
      setActionMessage({ severity: 'success', text: `Soal manual v1 (#${created.id}) dibuat.` });
      invalidateAll();
    },
    onError: (err) => {
      setActionMessage({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal membuat soal manual.') ?? 'Gagal.',
      });
    },
  });

  const submitReviewMutation = useMutation({
    mutationFn: (id: number) => submitVersionForReview(id, 'Siap direview'),
    onSuccess: () => {
      setActionMessage({ severity: 'success', text: 'Soal dikirim ke antrian PENDING_REVIEW.' });
      invalidateAll();
    },
    onError: (err) =>
      setActionMessage({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal mengirim ke review.') ?? 'Gagal.',
      }),
  });

  const reviewMutation = useMutation({
    mutationFn: (id: number) =>
      reviewQuestionVersion(id, {
        decision,
        comments: reviewComments,
        content_accuracy_score: contentScore,
        answer_key_accuracy_score: keyScore,
        reference_verified: true,
      }),
    onSuccess: (res) => {
      setReviewComments('');
      setActionMessage({
        severity: 'success',
        text: `Review tercatat (${res.review.decision}). Status kini: ${res.version.workflow_status}.`,
      });
      invalidateAll();
    },
    onError: (err) =>
      setActionMessage({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal menyimpan review.') ?? 'Gagal.',
      }),
  });

  const publishMutation = useMutation({
    mutationFn: (id: number) => publishQuestionVersion(id),
    onSuccess: () => {
      setActionMessage({ severity: 'success', text: 'QuestionVersion berhasil di-PUBLISH.' });
      invalidateAll();
    },
    onError: (err) =>
      setActionMessage({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal publish soal.') ?? 'Gagal.',
      }),
  });

  const retireMutation = useMutation({
    mutationFn: (id: number) => retireQuestionVersion(id),
    onSuccess: () => {
      setActionMessage({ severity: 'success', text: 'QuestionVersion berhasil di-RETIRE.' });
      invalidateAll();
    },
    onError: (err) =>
      setActionMessage({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal retire soal.') ?? 'Gagal.',
      }),
  });

  const branchMutation = useMutation({
    mutationFn: (questionId: number) => branchQuestionVersion(questionId, 'Revisi baru dari UI'),
    onSuccess: (newVersion) => {
      setSelectedVersionId(newVersion.id);
      setActionMessage({
        severity: 'success',
        text: `Versi baru v${newVersion.version_number} (DRAFT) berhasil dibuat.`,
      });
      invalidateAll();
    },
    onError: (err) =>
      setActionMessage({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal membuat versi baru.') ?? 'Gagal.',
      }),
  });

  const bulkImportMutation = useMutation({
    mutationFn: ({
      file,
      auto_publish,
      dry_run,
    }: {
      file: File;
      auto_publish: boolean;
      dry_run: boolean;
    }) => importQuestionsFile(file, { auto_publish, dry_run }),
    onSuccess: (result) => {
      setImportResult(result);
      setImportError('');
      if (!result.dry_run && result.created_count > 0) {
        setActionMessage({
          severity: 'success',
          text: `${result.created_count} soal berhasil diimpor (${result.workflow_status}).`,
        });
        invalidateAll();
      }
    },
    onError: (err) => {
      setImportError(
        getApiErrorMessage(err, 'Gagal memproses file import soal.') ?? 'Import gagal.',
      );
    },
  });

  const handleDownloadTemplate = async () => {
    setDownloadingTemplate(true);
    try {
      await downloadQuestionImportTemplate();
    } catch (err) {
      setImportError(
        getApiErrorMessage(err, 'Gagal mengunduh template CSV.') ?? 'Gagal unduh template.',
      );
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const handleCreateSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const rawOptions = [optA, optB, optC, optD]
      .map((text, idx) => ({ option_text: text.trim(), is_correct: idx === correctIndex }))
      .filter((opt) => opt.option_text.length > 0);
    createMutation.mutate({
      question_text: newText.trim(),
      media_url: newMediaUrl.trim() || undefined,
      question_type: 'SINGLE_CHOICE',
      difficulty: newDifficulty,
      explanation: newExplanation.trim(),
      options: rawOptions,
    });
  };

  const handleUploadQuestionMedia = async (file: File | null) => {
    if (!file) return;
    setUploadingMedia(true);
    try {
      const uploaded = await uploadQuestionImage(file);
      setNewMediaUrl(uploaded.url);
      setActionMessage({
        severity: 'success',
        text: `Gambar dikompres otomatis ke WebP (${uploaded.width}x${uploaded.height}, ${(uploaded.size_bytes / 1024).toFixed(1)} KB).`,
      });
    } catch (err) {
      setActionMessage({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal mengunggah gambar soal.') ?? 'Upload gagal.',
      });
    } finally {
      setUploadingMedia(false);
    }
  };

  const detail = detailQuery.data;

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
        }}
      >
        <PageHeader
          title="Bank Soal & Review Queue"
          description="Kelola versi soal, tinjau draf hasil AI/manual, dan publikasikan soal terverifikasi."
        />
        {canAuthor && (
          <Stack direction="row" sx={{ gap: 1.25, flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              startIcon={<UploadFileOutlinedIcon />}
              onClick={() => {
                setImportFile(null);
                setImportResult(null);
                setImportError('');
                setImportAutoPublish(false);
                setImportOpen(true);
              }}
            >
              Import CSV / Excel
            </Button>
            <Button
              variant="contained"
              startIcon={<AddOutlinedIcon />}
              onClick={() => setCreateOpen(true)}
            >
              Buat Soal Manual
            </Button>
          </Stack>
        )}
      </Stack>

      {actionMessage && (
        <Alert
          severity={actionMessage.severity}
          sx={{ mt: 2 }}
          onClose={() => setActionMessage(null)}
        >
          {actionMessage.text}
        </Alert>
      )}

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: 'center', mt: 3 }}>
        <TextField
          select
          size="small"
          label="Filter Status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          sx={{ minWidth: 220 }}
        >
          {STATUS_OPTIONS.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>
        <FormControlLabel
          control={<Checkbox checked={aiOnly} onChange={(e) => setAiOnly(e.target.checked)} />}
          label="Hanya soal AI-generated"
        />
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(300px, 380px) minmax(0, 1fr)' },
          gap: 3,
          mt: 2.5,
          alignItems: 'start',
        }}
      >
        <Card sx={{ p: 2, borderRadius: 3, maxHeight: 680, overflowY: 'auto' }}>
          {versionsQuery.isLoading ? (
            <LoadingState message="Memuat daftar versi soal..." />
          ) : !versionsQuery.data?.length ? (
            <Alert severity="info">Belum ada versi soal sesuai filter.</Alert>
          ) : (
            <Stack spacing={1.25}>
              {versionsQuery.data.map((item) => {
                const isSelected = item.id === selectedVersionId;
                return (
                  <Card
                    key={item.id}
                    variant="outlined"
                    onClick={() => setSelectedVersionId(item.id)}
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      cursor: 'pointer',
                      borderColor: isSelected ? '#0037b0' : 'divider',
                      bgcolor: isSelected ? '#eff4ff' : '#fff',
                    }}
                  >
                    <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                      <Typography variant="caption" sx={{ fontWeight: 800, color: '#0037b0' }}>
                        Q#{item.question} • v{item.version_number}
                      </Typography>
                      <Chip
                        size="small"
                        label={item.workflow_status}
                        color={statusColor(item.workflow_status)}
                      />
                    </Stack>
                    <Typography
                      variant="body2"
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {item.question_text}
                    </Typography>
                  </Card>
                );
              })}
            </Stack>
          )}
        </Card>

        <Card sx={{ p: 3, borderRadius: 3 }}>
          {!selectedVersionId ? (
            <Alert severity="info">Pilih salah satu versi soal di sebelah kiri untuk melihat detail &amp; aksi workflow.</Alert>
          ) : detailQuery.isLoading || !detail ? (
            <LoadingState message="Memuat detail versi soal..." />
          ) : (
            <Stack spacing={2.5}>
              <Stack
                direction="row"
                sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}
              >
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    Question #{detail.question} • v{detail.version_number}
                  </Typography>
                  <Chip label={detail.workflow_status} color={statusColor(detail.workflow_status)} />
                  {detail.is_ai_generated && <Chip label="AI Draft" size="small" color="secondary" />}
                </Stack>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
                  {canAuthor &&
                    (detail.workflow_status === 'DRAFT' ||
                      detail.workflow_status === 'REVISION_REQUIRED') && (
                      <Button
                        variant="contained"
                        size="small"
                        onClick={() => submitReviewMutation.mutate(detail.id)}
                        disabled={submitReviewMutation.isPending}
                      >
                        Kirim untuk Review
                      </Button>
                    )}
                  {canReview && detail.workflow_status === 'APPROVED' && (
                    <Button
                      variant="contained"
                      color="success"
                      size="small"
                      onClick={() => publishMutation.mutate(detail.id)}
                      disabled={publishMutation.isPending}
                    >
                      Publish ke Bank Soal
                    </Button>
                  )}
                  {canAuthor && detail.workflow_status === 'PUBLISHED' && (
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => branchMutation.mutate(detail.question)}
                      disabled={branchMutation.isPending}
                    >
                      Buat Versi Baru (v{detail.version_number + 1})
                    </Button>
                  )}
                  {canReview && detail.workflow_status !== 'RETIRED' && (
                    <Button
                      variant="outlined"
                      color="error"
                      size="small"
                      onClick={() => retireMutation.mutate(detail.id)}
                      disabled={retireMutation.isPending}
                    >
                      Retire
                    </Button>
                  )}
                </Stack>
              </Stack>

              <MathText text={detail.question_text} sx={{ lineHeight: 1.7 }} />

              <Stack spacing={1}>
                {detail.options.map((opt) => (
                  <Box
                    key={opt.id}
                    sx={{
                      p: 1.25,
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: opt.is_correct ? 'success.main' : 'divider',
                      bgcolor: opt.is_correct ? 'rgba(46, 125, 50, 0.08)' : '#f8f9ff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75, fontSize: '0.875rem' }}>
                      <strong>{String.fromCharCode(64 + opt.order)}.</strong>
                      <MathText text={opt.option_text} component="span" />
                    </Box>
                    {opt.is_correct && <CheckCircleOutlinedIcon color="success" fontSize="small" />}
                  </Box>
                ))}
              </Stack>

              {detail.explanation && (
                <Alert severity="info">
                  <strong>Pembahasan:</strong>{' '}
                  <MathText text={detail.explanation} component="span" />
                </Alert>
              )}

              {canReview && detail.workflow_status === 'PENDING_REVIEW' && (
                <>
                  <Divider />
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                    Formulir Review Manual
                  </Typography>
                  <Stack spacing={1.5}>
                    <TextField
                      select
                      size="small"
                      label="Keputusan Review"
                      value={decision}
                      onChange={(e) => setDecision(e.target.value as ReviewDecision)}
                    >
                      <MenuItem value="APPROVED">APPROVED (Setujui)</MenuItem>
                      <MenuItem value="REVISION_REQUIRED">REVISION_REQUIRED (Minta Revisi)</MenuItem>
                      <MenuItem value="COMMENTED">COMMENTED (Komentar saja)</MenuItem>
                      <MenuItem value="REJECTED">REJECTED (Tolak &amp; Retire)</MenuItem>
                    </TextField>
                    <Stack direction="row" spacing={1.5}>
                      <TextField
                        type="number"
                        size="small"
                        label="Akurasi Materi (1-5)"
                        value={contentScore}
                        onChange={(e) => setContentScore(Math.max(1, Math.min(5, Number(e.target.value) || 1)))}
                        fullWidth
                      />
                      <TextField
                        type="number"
                        size="small"
                        label="Akurasi Kunci (1-5)"
                        value={keyScore}
                        onChange={(e) => setKeyScore(Math.max(1, Math.min(5, Number(e.target.value) || 1)))}
                        fullWidth
                      />
                    </Stack>
                    <TextField
                      size="small"
                      multiline
                      minRows={2}
                      label="Catatan Reviewer"
                      value={reviewComments}
                      onChange={(e) => setReviewComments(e.target.value)}
                    />
                    <Button
                      variant="contained"
                      onClick={() => reviewMutation.mutate(detail.id)}
                      disabled={reviewMutation.isPending}
                    >
                      Simpan Keputusan Review
                    </Button>
                  </Stack>
                </>
              )}
            </Stack>
          )}
        </Card>
      </Box>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
        <Box component="form" onSubmit={handleCreateSubmit}>
          <DialogTitle>Buat Soal Manual (Single Choice)</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                label="Pertanyaan"
                required
                multiline
                minRows={3}
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
              />
              <TextField
                select
                label="Tingkat Kesulitan"
                value={newDifficulty}
                onChange={(e) => setNewDifficulty(e.target.value as Difficulty)}
              >
                <MenuItem value="VERY_EASY">Very Easy</MenuItem>
                <MenuItem value="EASY">Easy</MenuItem>
                <MenuItem value="MEDIUM">Medium</MenuItem>
                <MenuItem value="HARD">Hard</MenuItem>
                <MenuItem value="VERY_HARD">Very Hard</MenuItem>
              </TextField>
              <TextField label="Opsi A" required value={optA} onChange={(e) => setOptA(e.target.value)} />
              <TextField label="Opsi B" required value={optB} onChange={(e) => setOptB(e.target.value)} />
              <TextField label="Opsi C (Opsional)" value={optC} onChange={(e) => setOptC(e.target.value)} />
              <TextField label="Opsi D (Opsional)" value={optD} onChange={(e) => setOptD(e.target.value)} />
              <TextField
                select
                label="Kunci Jawaban Benar"
                value={correctIndex}
                onChange={(e) => setCorrectIndex(Number(e.target.value))}
              >
                <MenuItem value={0}>Opsi A</MenuItem>
                <MenuItem value={1}>Opsi B</MenuItem>
                <MenuItem value={2}>Opsi C</MenuItem>
                <MenuItem value={3}>Opsi D</MenuItem>
              </TextField>
              <TextField
                label="Pembahasan"
                multiline
                minRows={2}
                value={newExplanation}
                onChange={(e) => setNewExplanation(e.target.value)}
              />
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  border: '1px dashed #94a3b8',
                  bgcolor: '#f8fafc',
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 0.75 }}>
                  Gambar Soal Opsional (PNG/JPG otomatis dikompres ke WebP)
                </Typography>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingMedia}
                  onChange={(e) => void handleUploadQuestionMedia(e.target.files?.[0] ?? null)}
                />
                {uploadingMedia && (
                  <Typography variant="caption" color="primary" sx={{ display: 'block', mt: 0.5 }}>
                    Mengompres &amp; mengunggah gambar ke WebP...
                  </Typography>
                )}
                {newMediaUrl && (
                  <Box sx={{ mt: 1 }}>
                    <Box
                      component="img"
                      src={newMediaUrl}
                      alt="Preview gambar soal"
                      sx={{ maxWidth: '100%', maxHeight: 160, borderRadius: 1.5, display: 'block' }}
                    />
                    <Button size="small" color="error" onClick={() => setNewMediaUrl('')} sx={{ mt: 0.5 }}>
                      Hapus Gambar
                    </Button>
                  </Box>
                )}
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateOpen(false)}>Batal</Button>
            <Button type="submit" variant="contained" disabled={createMutation.isPending}>
              Simpan Draft
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog
        open={importOpen}
        onClose={() => !bulkImportMutation.isPending && setImportOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Import Massal Soal (CSV / Excel .xlsx)</DialogTitle>
        <DialogContent dividers>
          <Stack sx={{ gap: 2 }}>
            <Alert severity="info">
              Mendukung soal Pilihan Ganda, Pilihan Ganda Kompleks (`A,C`), TKP bobot 1–5
              (`score_a..score_e`), Numerik, Isian Singkat, Essay, serta rumus matematika KaTeX
              (`$...$`).
            </Alert>

            <Box>
              <Button
                variant="outlined"
                size="small"
                startIcon={<DownloadOutlinedIcon />}
                disabled={downloadingTemplate}
                onClick={() => void handleDownloadTemplate()}
              >
                {downloadingTemplate ? 'Mengunduh...' : 'Unduh Template CSV (Buka di Excel)'}
              </Button>
            </Box>

            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                border: '1px dashed #94a3b8',
                bgcolor: '#f8fafc',
              }}
            >
              <input
                type="file"
                accept=".csv,.xlsx"
                onChange={(event) => {
                  const picked = event.target.files?.[0] ?? null;
                  setImportFile(picked);
                  setImportResult(null);
                  setImportError('');
                }}
              />
              {importFile && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                  File dipilih: <strong>{importFile.name}</strong> (
                  {(importFile.size / 1024).toFixed(1)} KB)
                </Typography>
              )}
            </Box>

            {canReview && (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={importAutoPublish}
                    onChange={(event) => setImportAutoPublish(event.target.checked)}
                    disabled={bulkImportMutation.isPending}
                  />
                }
                label="Langsung publikasikan (PUBLISHED) tanpa lewat draft"
              />
            )}

            {importError && <Alert severity="error">{importError}</Alert>}

            {importResult && (
              <Stack sx={{ gap: 1.25 }}>
                <Alert severity={importResult.failed_count > 0 ? 'warning' : 'success'}>
                  {importResult.dry_run ? (
                    <>
                      Hasil cek format (Dry Run): <strong>{importResult.valid_rows}</strong> dari{' '}
                      <strong>{importResult.total_rows}</strong> baris siap diimpor (
                      <strong>{importResult.failed_count}</strong> error).
                    </>
                  ) : (
                    <>
                      Import selesai: <strong>{importResult.created_count}</strong> soal dibuat
                      sebagai <strong>{importResult.workflow_status}</strong> (
                      <strong>{importResult.failed_count}</strong> gagal).
                    </>
                  )}
                </Alert>

                {importResult.errors.length > 0 && (
                  <Box
                    sx={{
                      maxHeight: 180,
                      overflowY: 'auto',
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: '#fef2f2',
                      border: '1px solid #fecaca',
                    }}
                  >
                    <Typography variant="caption" sx={{ fontWeight: 800, color: '#991b1b' }}>
                      Detail Baris Bermasalah:
                    </Typography>
                    {importResult.errors.map((errItem, idx) => (
                      <Typography key={idx} variant="caption" sx={{ display: 'block', color: '#7f1d1d' }}>
                        • Baris {errItem.row}: {errItem.message}
                      </Typography>
                    ))}
                  </Box>
                )}
              </Stack>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setImportOpen(false)} disabled={bulkImportMutation.isPending}>
            Tutup
          </Button>
          <Button
            variant="outlined"
            disabled={!importFile || bulkImportMutation.isPending}
            onClick={() =>
              importFile &&
              bulkImportMutation.mutate({
                file: importFile,
                auto_publish: importAutoPublish,
                dry_run: true,
              })
            }
          >
            Cek Format (Dry Run)
          </Button>
          <Button
            variant="contained"
            disabled={!importFile || bulkImportMutation.isPending}
            onClick={() =>
              importFile &&
              bulkImportMutation.mutate({
                file: importFile,
                auto_publish: importAutoPublish,
                dry_run: false,
              })
            }
          >
            {bulkImportMutation.isPending ? 'Memproses...' : 'Import Sekarang'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function statusColor(
  status: WorkflowStatus,
): 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' {
  switch (status) {
    case 'PUBLISHED':
      return 'success';
    case 'APPROVED':
      return 'primary';
    case 'PENDING_REVIEW':
      return 'warning';
    case 'REVISION_REQUIRED':
    case 'RETIRED':
      return 'error';
    default:
      return 'default';
  }
}
