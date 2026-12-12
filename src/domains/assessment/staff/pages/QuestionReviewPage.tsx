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
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import LoadingState from '@/components/ui/LoadingState';
import MathText from '@/components/ui/MathText';
import PageHeader from '@/components/ui/PageHeader';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { AUTHOR_ROLES, REVIEWER_ROLES } from '@/core/auth/auth.types';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';
import type { QuestionType } from '@/domains/assessment/attempt/types/attempt.types';

import {
  branchQuestionVersion,
  createManualQuestion,
  getQuestionVersion,
  listMasterSources,
  listMasterSubjects,
  listMasterTopics,
  listQuestionIssueReports,
  listQuestionVersions,
  publishQuestionVersion,
  retireQuestionVersion,
  reviewQuestionVersion,
  submitVersionForReview,
  uploadQuestionImage,
  type Difficulty,
  type ReviewDecision,
  type WorkflowStatus,
} from '../api/staffApi';
import QuestionAssetsPanel from '../components/QuestionAssetsPanel';
import QuestionBulkImportDialog from '../components/QuestionBulkImportDialog';
import QuestionIssueQueuePanel from '../components/QuestionIssueQueuePanel';

const QUESTION_TYPE_OPTIONS: { value: QuestionType; label: string }[] = [
  { value: 'SINGLE_CHOICE', label: 'Pilihan Ganda (Single Choice)' },
  { value: 'MULTIPLE_CHOICE', label: 'Pilihan Ganda Kompleks (Multiple Choice)' },
  { value: 'TRUE_FALSE', label: 'Benar / Salah (True/False)' },
  { value: 'MATCHING', label: 'Menjodohkan (Matching)' },
  { value: 'SHORT_ANSWER', label: 'Isian Singkat (Short Answer)' },
  { value: 'NUMERICAL', label: 'Numerik (Numerical)' },
  { value: 'ESSAY', label: 'Uraian / Esai (Essay)' },
];

const TEXT_ONLY_TYPES = new Set<QuestionType>(['SHORT_ANSWER', 'NUMERICAL', 'ESSAY']);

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

  const [activeTab, setActiveTab] = useState<'versions' | 'issues'>('versions');
  const [statusFilter, setStatusFilter] = useState('');
  const [aiOnly, setAiOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const debouncedSearch = useDebouncedValue(search.trim());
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
  const [newCode, setNewCode] = useState('');
  const [newQuestionType, setNewQuestionType] = useState<QuestionType>('SINGLE_CHOICE');
  const [newText, setNewText] = useState('');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [newDifficulty, setNewDifficulty] = useState<Difficulty>('MEDIUM');
  const [newSubjectId, setNewSubjectId] = useState('');
  const [newTopicId, setNewTopicId] = useState('');
  const [newSourceId, setNewSourceId] = useState('');
  const [newEstimatedSeconds, setNewEstimatedSeconds] = useState('');
  const [newExpectedAnswer, setNewExpectedAnswer] = useState('');
  const [newNumericalTolerance, setNewNumericalTolerance] = useState('');
  const [matchingPairs, setMatchingPairs] = useState<{ option_text: string; match_target: string }[]>([
    { option_text: '', match_target: '' },
    { option_text: '', match_target: '' },
    { option_text: '', match_target: '' },
  ]);
  const [newExplanation, setNewExplanation] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [optAScore, setOptAScore] = useState('');
  const [optBScore, setOptBScore] = useState('');
  const [optCScore, setOptCScore] = useState('');
  const [optDScore, setOptDScore] = useState('');
  const [correctIndex, setCorrectIndex] = useState(0);

  // Bulk CSV/Excel import modal state
  const [importOpen, setImportOpen] = useState(false);

  const openIssueCountQuery = useQuery({
    queryKey: ['staff-question-issues-open-count'],
    queryFn: () => listQuestionIssueReports({ report_status: 'OPEN', page_size: 1 }),
  });

  const subjectsQuery = useQuery({
    queryKey: ['staff-master-subjects'],
    queryFn: () => listMasterSubjects({ is_active: true, page_size: 100 }),
    enabled: createOpen,
  });

  const topicsQuery = useQuery({
    queryKey: ['staff-master-topics', newSubjectId],
    queryFn: () =>
      listMasterTopics({
        subject_id: newSubjectId ? Number(newSubjectId) : undefined,
        is_active: true,
        page_size: 100,
      }),
    enabled: createOpen,
  });

  const sourcesQuery = useQuery({
    queryKey: ['staff-master-sources'],
    queryFn: () => listMasterSources({ page_size: 100 }),
    enabled: createOpen,
  });

  const versionsQuery = useQuery({
    queryKey: ['staff-question-versions', statusFilter, aiOnly, debouncedSearch, page, pageSize],
    queryFn: () =>
      listQuestionVersions({
        workflow_status: statusFilter || undefined,
        is_ai_generated: aiOnly ? true : undefined,
        search: debouncedSearch || undefined,
        page,
        page_size: pageSize,
      }),
    placeholderData: keepPreviousData,
  });

  const versionItems = versionsQuery.data?.results ?? [];
  const totalVersions = versionsQuery.data?.count ?? 0;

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
      setNewCode('');
      setNewQuestionType('SINGLE_CHOICE');
      setNewText('');
      setNewMediaUrl('');
      setNewSubjectId('');
      setNewTopicId('');
      setNewSourceId('');
      setNewEstimatedSeconds('');
      setNewExpectedAnswer('');
      setNewNumericalTolerance('');
      setMatchingPairs([
        { option_text: '', match_target: '' },
        { option_text: '', match_target: '' },
        { option_text: '', match_target: '' },
      ]);
      setNewExplanation('');
      setOptA('');
      setOptB('');
      setOptC('');
      setOptD('');
      setOptAScore('');
      setOptBScore('');
      setOptCScore('');
      setOptDScore('');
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

  const handleCreateSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const isTextOnly = TEXT_ONLY_TYPES.has(newQuestionType);
    const isMatching = newQuestionType === 'MATCHING';
    const scoreInputs = [optAScore, optBScore, optCScore, optDScore];
    const rawOptions = isTextOnly
      ? []
      : isMatching
        ? matchingPairs
            .map((pair) => ({
              option_text: pair.option_text.trim(),
              match_target: pair.match_target.trim(),
              is_correct: true,
            }))
            .filter((pair) => pair.option_text.length > 0 && pair.match_target.length > 0)
        : [optA, optB, optC, optD]
            .map((text, idx) => {
              const trimmedScore = scoreInputs[idx].trim();
              return {
                option_text: text.trim(),
                is_correct: idx === correctIndex,
                ...(trimmedScore !== '' ? { option_score: trimmedScore } : {}),
              };
            })
            .filter((opt) => opt.option_text.length > 0);
    createMutation.mutate({
      code: newCode.trim() || undefined,
      question_text: newText.trim(),
      media_url: newMediaUrl.trim() || undefined,
      question_type: newQuestionType,
      difficulty: newDifficulty,
      subject_id: newSubjectId ? Number(newSubjectId) : undefined,
      topic_id: newTopicId ? Number(newTopicId) : undefined,
      source_id: newSourceId ? Number(newSourceId) : undefined,
      estimated_time_seconds: newEstimatedSeconds ? Number(newEstimatedSeconds) : undefined,
      expected_answer_text: isTextOnly ? newExpectedAnswer.trim() || undefined : undefined,
      numerical_tolerance:
        newQuestionType === 'NUMERICAL' && newNumericalTolerance.trim() !== ''
          ? newNumericalTolerance.trim()
          : undefined,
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
              onClick={() => setImportOpen(true)}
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

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mt: 2 }}>
        <Tabs
          value={activeTab}
          onChange={(_event, value: 'versions' | 'issues') => setActiveTab(value)}
        >
          <Tab value="versions" label="Bank Soal & Review Queue" sx={{ fontWeight: 700 }} />
          <Tab
            value="issues"
            icon={<FlagOutlinedIcon fontSize="small" />}
            iconPosition="start"
            label={`Laporan Soal Bermasalah${
              (openIssueCountQuery.data?.count ?? 0) > 0
                ? ` (${openIssueCountQuery.data?.count} Open)`
                : ''
            }`}
            sx={{ fontWeight: 700 }}
          />
        </Tabs>
      </Box>

      {activeTab === 'issues' ? (
        <QuestionIssueQueuePanel
          canReview={canReview}
          onInspectVersion={(versionId) => {
            setSelectedVersionId(versionId);
            setActiveTab('versions');
          }}
          onFeedback={setActionMessage}
        />
      ) : (
        <>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { xs: 'stretch', sm: 'center' }, mt: 2.5 }}>
        <TextField
          select
          size="small"
          label="Filter Status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 200 }}
        >
          {STATUS_OPTIONS.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          size="small"
          placeholder="Cari teks soal..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          sx={{ flex: 1, minWidth: 220 }}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={aiOnly}
              onChange={(e) => {
                setAiOnly(e.target.checked);
                setPage(1);
              }}
            />
          }
          label="Hanya soal AI-generated"
        />
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(300px, 400px) minmax(0, 1fr)' },
          gap: 3,
          mt: 2.5,
          alignItems: 'start',
        }}
      >
        <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Box sx={{ p: 2, maxHeight: 620, overflowY: 'auto' }}>
            {versionsQuery.isLoading ? (
              <LoadingState message="Memuat daftar versi soal..." />
            ) : versionsQuery.isError ? (
              <Alert severity="error">Gagal memuat daftar versi soal. Coba muat ulang halaman.</Alert>
            ) : !versionItems.length ? (
              <Alert severity="info">Belum ada versi soal sesuai filter.</Alert>
            ) : (
              <Stack spacing={1.25}>
                {versionItems.map((item) => {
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
                          {item.question_code || `Q#${item.question}`} • v{item.version_number}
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
          </Box>
          {totalVersions > 0 && (
            <ServerTablePagination
              count={totalVersions}
              page={page}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
              rowsPerPageOptions={[10, 20, 50]}
            />
          )}
        </Card>

        <Card sx={{ p: 3, borderRadius: 3 }}>
          {!selectedVersionId ? (
            <Alert severity="info">Pilih salah satu versi soal di sebelah kiri untuk melihat detail &amp; aksi workflow.</Alert>
          ) : detailQuery.isLoading ? (
            <LoadingState message="Memuat detail versi soal..." />
          ) : detailQuery.isError || !detail ? (
            <Alert severity="error">
              Gagal memuat detail versi soal. Silakan pilih soal lain atau muat ulang.
            </Alert>
          ) : (
            <Stack spacing={2.5}>
              <Stack
                direction="row"
                sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}
              >
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    {detail.question_code || `Question #${detail.question}`} • v{detail.version_number}
                  </Typography>
                  <Chip label={detail.workflow_status} color={statusColor(detail.workflow_status)} />
                  {detail.canonical_status && detail.canonical_status !== detail.workflow_status && (
                    <Chip size="small" variant="outlined" label={`Alias: ${detail.canonical_status}`} />
                  )}
                  {detail.is_ai_generated && <Chip label="AI Draft" size="small" color="secondary" />}
                  {(detail.open_issue_count ?? 0) > 0 && (
                    <Chip
                      size="small"
                      color="warning"
                      icon={<FlagOutlinedIcon />}
                      label={`${detail.open_issue_count} Laporan Open`}
                      onClick={() => setActiveTab('issues')}
                      clickable
                    />
                  )}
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

              <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', gap: 0.75 }}>
                <Chip size="small" variant="outlined" label={`Tipe: ${detail.question_type}`} />
                {detail.difficulty && (
                  <Chip size="small" variant="outlined" label={`Kesulitan: ${detail.difficulty}`} />
                )}
                {detail.language && (
                  <Chip size="small" variant="outlined" label={`Bahasa: ${detail.language}`} />
                )}
                {detail.estimated_time_seconds && (
                  <Chip
                    size="small"
                    variant="outlined"
                    label={`Est. ${detail.estimated_time_seconds} dtk`}
                  />
                )}
                {detail.valid_until && (
                  <Chip size="small" variant="outlined" label={`Berlaku s.d. ${detail.valid_until}`} />
                )}
              </Stack>

              {detail.is_used_in_active_revision && (detail.active_revision_usages?.length ?? 0) > 0 && (
                <Alert severity="warning" icon={<WarningAmberOutlinedIcon fontSize="small" />}>
                  <Typography variant="caption" sx={{ fontWeight: 700, display: 'block' }}>
                    Dipakai pada {detail.active_revision_usages!.length} revisi ujian PUBLISHED:
                  </Typography>
                  <Typography variant="caption">
                    {detail.active_revision_usages!
                      .map((u) => `${u.exam_title} (Rev #${u.revision_number}, Soal #${u.question_order})`)
                      .join(' • ')}
                  </Typography>
                </Alert>
              )}

              <MathText text={detail.question_text} sx={{ lineHeight: 1.7 }} />

              {detail.media_url && (
                <Box
                  component="img"
                  src={detail.media_url}
                  alt={`Media soal ${detail.question_code || detail.question}`}
                  sx={{ maxWidth: '100%', maxHeight: 260, borderRadius: 2, alignSelf: 'flex-start' }}
                />
              )}

              <QuestionAssetsPanel
                questionVersionId={detail.id}
                assets={detail.assets ?? []}
                editable={
                  canAuthor &&
                  (detail.workflow_status === 'DRAFT' ||
                    detail.workflow_status === 'REVISION_REQUIRED')
                }
                onUpdated={invalidateAll}
              />

              {detail.expected_answer_text && (
                <Alert severity="success" variant="outlined">
                  <strong>Kunci Jawaban Teks/Numerik:</strong> {detail.expected_answer_text}
                  {detail.numerical_tolerance ? ` (±${detail.numerical_tolerance})` : ''}
                </Alert>
              )}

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
                      {detail.question_type === 'MATCHING' && opt.match_target && (
                        <>
                          <Typography component="span" sx={{ mx: 0.5, fontWeight: 700, color: 'primary.main' }}>
                            →
                          </Typography>
                          <MathText text={opt.match_target} component="span" />
                        </>
                      )}
                    </Box>
                    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                      {opt.option_score !== undefined && opt.option_score !== null && (
                        <Chip size="small" label={`Poin ${opt.option_score}`} variant="outlined" />
                      )}
                      {opt.is_correct && <CheckCircleOutlinedIcon color="success" fontSize="small" />}
                    </Stack>
                  </Box>
                ))}
              </Stack>

              {detail.explanation && (
                <Alert severity="info">
                  <strong>Pembahasan:</strong>{' '}
                  <MathText text={detail.explanation} component="span" />
                </Alert>
              )}

              {detail.status_history && detail.status_history.length > 0 && (
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', display: 'block', mb: 0.75 }}>
                    RIWAYAT STATUS ({detail.status_history.length})
                  </Typography>
                  <Stack spacing={0.5}>
                    {detail.status_history.slice(0, 5).map((hist) => (
                      <Typography key={hist.id} variant="caption" color="text.secondary">
                        • {new Date(hist.changed_at).toLocaleString('id-ID')}:{' '}
                        <strong>{hist.from_status || 'NEW'} → {hist.to_status}</strong>
                        {hist.comment ? ` (${hist.comment})` : ''}
                      </Typography>
                    ))}
                  </Stack>
                </Box>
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
        </>
      )}

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
        <Box component="form" onSubmit={handleCreateSubmit}>
          <DialogTitle>Buat Soal Manual (Metadata 5.1)</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <TextField
                  size="small"
                  label="Kode Soal (Opsional)"
                  placeholder="Otomatis jika kosong"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  fullWidth
                />
                <TextField
                  select
                  size="small"
                  label="Tipe Soal"
                  value={newQuestionType}
                  onChange={(e) => setNewQuestionType(e.target.value as QuestionType)}
                  fullWidth
                >
                  {QUESTION_TYPE_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <TextField
                  select
                  size="small"
                  label="Mata Pelajaran / Bidang"
                  value={newSubjectId}
                  onChange={(e) => {
                    setNewSubjectId(e.target.value);
                    setNewTopicId('');
                  }}
                  fullWidth
                >
                  <MenuItem value="">— Opsional —</MenuItem>
                  {(subjectsQuery.data?.results ?? []).map((subj) => (
                    <MenuItem key={subj.id} value={String(subj.id)}>
                      {subj.name}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  select
                  size="small"
                  label="Topik"
                  value={newTopicId}
                  onChange={(e) => setNewTopicId(e.target.value)}
                  fullWidth
                >
                  <MenuItem value="">— Opsional —</MenuItem>
                  {(topicsQuery.data?.results ?? []).map((topic) => (
                    <MenuItem key={topic.id} value={String(topic.id)}>
                      {topic.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <TextField
                  select
                  size="small"
                  label="Sumber Soal (Opsional)"
                  value={newSourceId}
                  onChange={(e) => setNewSourceId(e.target.value)}
                  fullWidth
                >
                  <MenuItem value="">— Opsional —</MenuItem>
                  {(sourcesQuery.data?.results ?? []).map((src) => (
                    <MenuItem key={src.id} value={String(src.id)}>
                      {src.name}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  size="small"
                  type="number"
                  label="Est. Waktu (detik)"
                  value={newEstimatedSeconds}
                  onChange={(e) => setNewEstimatedSeconds(e.target.value)}
                  fullWidth
                />
              </Stack>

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
                size="small"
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

              {TEXT_ONLY_TYPES.has(newQuestionType) ? (
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <TextField
                    size="small"
                    label={
                      newQuestionType === 'NUMERICAL'
                        ? 'Kunci Jawaban Angka'
                        : 'Kunci / Referensi Jawaban'
                    }
                    value={newExpectedAnswer}
                    onChange={(e) => setNewExpectedAnswer(e.target.value)}
                    fullWidth
                  />
                  {newQuestionType === 'NUMERICAL' && (
                    <TextField
                      size="small"
                      label="Toleransi (±)"
                      placeholder="Contoh: 0.01"
                      value={newNumericalTolerance}
                      onChange={(e) => setNewNumericalTolerance(e.target.value)}
                      sx={{ width: { sm: 160 } }}
                    />
                  )}
                </Stack>
              ) : newQuestionType === 'MATCHING' ? (
                <Stack spacing={1.25}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                    Pasangan Menjodohkan (minimal 2 pasangan — kolom kanan akan diacak otomatis saat CBT)
                  </Typography>
                  {matchingPairs.map((pair, idx) => (
                    <Stack key={idx} direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                      <TextField
                        size="small"
                        label={`Premis Kiri #${idx + 1}`}
                        required={idx < 2}
                        value={pair.option_text}
                        onChange={(e) => {
                          const val = e.target.value;
                          setMatchingPairs((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, option_text: val } : item)),
                          );
                        }}
                        fullWidth
                      />
                      <TextField
                        size="small"
                        label={`Pasangan Kanan #${idx + 1}`}
                        required={idx < 2}
                        value={pair.match_target}
                        onChange={(e) => {
                          const val = e.target.value;
                          setMatchingPairs((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, match_target: val } : item)),
                          );
                        }}
                        fullWidth
                      />
                      {matchingPairs.length > 2 && (
                        <Button
                          size="small"
                          color="error"
                          onClick={() =>
                            setMatchingPairs((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          Hapus
                        </Button>
                      )}
                    </Stack>
                  ))}
                  <Box>
                    <Button
                      size="small"
                      onClick={() =>
                        setMatchingPairs((prev) => [...prev, { option_text: '', match_target: '' }])
                      }
                    >
                      + Tambah Pasangan
                    </Button>
                  </Box>
                </Stack>
              ) : (
                <>
                  <Stack direction="row" spacing={1}>
                    <TextField size="small" label="Opsi A" required value={optA} onChange={(e) => setOptA(e.target.value)} fullWidth />
                    <TextField size="small" label="Poin" placeholder="Opsional" value={optAScore} onChange={(e) => setOptAScore(e.target.value)} sx={{ width: 110 }} />
                  </Stack>
                  <Stack direction="row" spacing={1}>
                    <TextField size="small" label="Opsi B" required value={optB} onChange={(e) => setOptB(e.target.value)} fullWidth />
                    <TextField size="small" label="Poin" placeholder="Opsional" value={optBScore} onChange={(e) => setOptBScore(e.target.value)} sx={{ width: 110 }} />
                  </Stack>
                  <Stack direction="row" spacing={1}>
                    <TextField size="small" label="Opsi C (Opsional)" value={optC} onChange={(e) => setOptC(e.target.value)} fullWidth />
                    <TextField size="small" label="Poin" placeholder="Opsional" value={optCScore} onChange={(e) => setOptCScore(e.target.value)} sx={{ width: 110 }} />
                  </Stack>
                  <Stack direction="row" spacing={1}>
                    <TextField size="small" label="Opsi D (Opsional)" value={optD} onChange={(e) => setOptD(e.target.value)} fullWidth />
                    <TextField size="small" label="Poin" placeholder="Opsional" value={optDScore} onChange={(e) => setOptDScore(e.target.value)} sx={{ width: 110 }} />
                  </Stack>
                  <TextField
                    select
                    size="small"
                    label="Kunci Jawaban Benar"
                    value={correctIndex}
                    onChange={(e) => setCorrectIndex(Number(e.target.value))}
                  >
                    <MenuItem value={0}>Opsi A</MenuItem>
                    <MenuItem value={1}>Opsi B</MenuItem>
                    <MenuItem value={2}>Opsi C</MenuItem>
                    <MenuItem value={3}>Opsi D</MenuItem>
                  </TextField>
                </>
              )}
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

      <QuestionBulkImportDialog
        open={importOpen}
        canAutoPublish={canReview}
        onClose={() => setImportOpen(false)}
        onImported={(result) => {
          setActionMessage({
            severity: 'success',
            text: `${result.created_count} soal berhasil diimpor (${result.workflow_status}).`,
          });
          invalidateAll();
        }}
      />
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
