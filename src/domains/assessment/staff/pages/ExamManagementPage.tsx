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
  MenuItem,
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
import GppMaybeOutlinedIcon from '@mui/icons-material/GppMaybeOutlined';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { ADMIN_ROLES } from '@/core/auth/auth.types';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';
import {
  getExamProctoringSummary,
  getExamScoreDistribution,
} from '@/domains/assessment/attempt/api/attemptApi';
import { useCatalogTaxonomy } from '@/domains/assessment/catalog/hooks/useCatalogTaxonomy';
import { useExams } from '@/domains/assessment/exam/hooks/useExams';

import {
  createCTTAnalysisRun,
  createExam,
  createExamRevision,
  downloadExamScoresCsv,
  listExamBlueprints,
  listExamRevisions,
  listQuestionVersions,
  publishExamRevision,
  type CTTAnalysisRun,
} from '../api/staffApi';
import ExamSessionPanel from '../components/ExamSessionPanel';
import ScoreDistributionCard from '../components/ScoreDistributionCard';

const ASSESSMENT_STATUS_OPTIONS = [
  { value: 'PREPARATION_SIMULATION', label: 'Simulasi Persiapan / Latihan' },
  { value: 'OFFICIAL_REGULATION', label: 'Berbasis Regulasi / Kisi-Kisi' },
  { value: 'INSTITUTIONAL_INTERNAL', label: 'Ujian Internal Institusi' },
  { value: 'ORGANIZATION_CUSTOM', label: 'Asesmen Buatan Organisasi' },
];

export default function ExamManagementPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const isAdmin = userHasAnyRole(user, ADMIN_ROLES);

  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState(60);
  const [categoryId, setCategoryId] = useState('');
  const [educationLevelId, setEducationLevelId] = useState('');
  const [examTypeId, setExamTypeId] = useState('');
  const [assessmentStatus, setAssessmentStatus] = useState('PREPARATION_SIMULATION');
  const [disclaimerText, setDisclaimerText] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [requireFullscreen, setRequireFullscreen] = useState(false);
  const [disableCopyPaste, setDisableCopyPaste] = useState(true);
  const [maxViolations, setMaxViolations] = useState(0);
  const [autoSubmitOnViolation, setAutoSubmitOnViolation] = useState(false);
  const [selectedExamId, setSelectedExamId] = useState<number | null>(null);
  const [selectedBlueprintId, setSelectedBlueprintId] = useState('');
  const [blueprintSeed, setBlueprintSeed] = useState('');
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<number[]>([]);
  const [cttReport, setCttReport] = useState<CTTAnalysisRun | null>(null);
  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [exportingCsv, setExportingCsv] = useState(false);

  // Server-side pagination state for Published Question Picker & Proctoring Audit Table
  const [pubPage, setPubPage] = useState(1);
  const [pubPageSize, setPubPageSize] = useState(20);
  const [pubSearch, setPubSearch] = useState('');
  const debouncedPubSearch = useDebouncedValue(pubSearch.trim());

  const [procPage, setProcPage] = useState(1);
  const [procPageSize, setProcPageSize] = useState(10);
  const [procSearch, setProcSearch] = useState('');
  const debouncedProcSearch = useDebouncedValue(procSearch.trim());

  const examsQuery = useExams();
  const taxonomyQuery = useCatalogTaxonomy();
  const blueprintsQuery = useQuery({
    queryKey: ['staff-exam-blueprints'],
    queryFn: () => listExamBlueprints({ is_active: true, page_size: 100 }),
  });
  const activeBlueprints = blueprintsQuery.data?.results ?? [];
  const selectedExam = examsQuery.data?.find((item) => item.id === selectedExamId) ?? null;
  const revisionsQuery = useQuery({
    queryKey: ['exam-revisions', selectedExamId],
    queryFn: () => listExamRevisions(selectedExamId!),
    enabled: Boolean(selectedExamId),
  });
  const publishedQuestionsQuery = useQuery({
    queryKey: ['published-question-versions', pubPage, pubPageSize, debouncedPubSearch],
    queryFn: () =>
      listQuestionVersions({
        workflow_status: 'PUBLISHED',
        page: pubPage,
        page_size: pubPageSize,
        search: debouncedPubSearch || undefined,
      }),
    placeholderData: keepPreviousData,
  });
  const proctoringQuery = useQuery({
    queryKey: ['exam-proctoring-summary', selectedExamId, procPage, procPageSize, debouncedProcSearch],
    queryFn: () =>
      getExamProctoringSummary(selectedExamId!, {
        page: procPage,
        page_size: procPageSize,
        search: debouncedProcSearch || undefined,
      }),
    enabled: Boolean(selectedExamId),
    placeholderData: keepPreviousData,
  });

  const publishedQuestionRows = publishedQuestionsQuery.data?.results ?? [];
  const totalPublishedQuestions = publishedQuestionsQuery.data?.count ?? 0;
  const proctoringRows = proctoringQuery.data?.results ?? [];
  const totalProctoringRows = proctoringQuery.data?.count ?? 0;

  const createExamMutation = useMutation({
    mutationFn: createExam,
    onSuccess: (exam) => {
      setTitle('');
      setCategoryId('');
      setEducationLevelId('');
      setExamTypeId('');
      setAssessmentStatus('PREPARATION_SIMULATION');
      setDisclaimerText('');
      setAccessToken('');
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
    mutationFn: ({
      examId,
      blueprint_id,
      seed,
    }: {
      examId: number;
      blueprint_id?: number;
      seed?: number;
    }) => createExamRevision(examId, { blueprint_id, seed }),
    onSuccess: (rev) => {
      setFeedback({
        severity: 'success',
        text: rev.blueprint
          ? `Draft Revision #${rev.revision_number} berhasil digenerate dari Blueprint #${rev.blueprint} (${rev.item_count} soal).`
          : `Draft Revision #${rev.revision_number} berhasil dibuat.`,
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
        selectedQuestionIds.length > 0
          ? selectedQuestionIds.map((id) => ({ question_version_id: id, weight: '1.000' }))
          : undefined,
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

  const scoreDistributionQuery = useQuery({
    queryKey: ['staff-exam-score-distribution', selectedExamId],
    queryFn: () => getExamScoreDistribution(selectedExamId!),
    enabled: Boolean(selectedExamId),
  });

  const handleCreateExam = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) return;
    createExamMutation.mutate({
      title: title.trim(),
      duration,
      category: categoryId ? Number(categoryId) : undefined,
      education_level: educationLevelId ? Number(educationLevelId) : undefined,
      exam_type: examTypeId ? Number(examTypeId) : undefined,
      assessment_status: assessmentStatus,
      disclaimer_text: disclaimerText.trim() || undefined,
      access_token: accessToken.trim() || undefined,
      require_fullscreen: requireFullscreen,
      disable_copy_paste: disableCopyPaste,
      max_violations: maxViolations,
      auto_submit_on_violation: maxViolations > 0 && autoSubmitOnViolation,
    });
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
                  <TextField
                    select
                    size="small"
                    label="Kategori Ujian"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                  >
                    <MenuItem value="">— Opsional —</MenuItem>
                    {(taxonomyQuery.data?.exam_categories ?? []).map((cat) => (
                      <MenuItem key={cat.id} value={String(cat.id)}>
                        {cat.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    size="small"
                    label="Jenjang Pendidikan"
                    value={educationLevelId}
                    onChange={(e) => setEducationLevelId(e.target.value)}
                  >
                    <MenuItem value="">— Opsional —</MenuItem>
                    {(taxonomyQuery.data?.education_levels ?? []).map((lvl) => (
                      <MenuItem key={lvl.id} value={String(lvl.id)}>
                        {lvl.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    size="small"
                    label="Tipe Asesmen"
                    value={examTypeId}
                    onChange={(e) => setExamTypeId(e.target.value)}
                  >
                    <MenuItem value="">— Opsional —</MenuItem>
                    {(taxonomyQuery.data?.exam_types ?? []).map((et) => (
                      <MenuItem key={et.id} value={String(et.id)}>
                        {et.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    size="small"
                    label="Status Paket (Kepatuhan Label)"
                    value={assessmentStatus}
                    onChange={(e) => setAssessmentStatus(e.target.value)}
                  >
                    {ASSESSMENT_STATUS_OPTIONS.map((opt) => (
                      <MenuItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    size="small"
                    label="Disclaimer Khusus (Opsional)"
                    placeholder="Kosongkan untuk disclaimer baku"
                    value={disclaimerText}
                    onChange={(e) => setDisclaimerText(e.target.value)}
                  />
                  <TextField
                    size="small"
                    label="Token Akses Ujian (Opsional)"
                    placeholder="Kosongkan jika tanpa token"
                    value={accessToken}
                    onChange={(e) => setAccessToken(e.target.value)}
                  />
                  <Divider />
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary' }}>
                    KEBIJAKAN INTEGRITAS / ANTI-CURANG
                  </Typography>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={disableCopyPaste}
                        onChange={(e) => setDisableCopyPaste(e.target.checked)}
                      />
                    }
                    label={<Typography variant="body2">Blokir copy-paste &amp; klik kanan</Typography>}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={requireFullscreen}
                        onChange={(e) => setRequireFullscreen(e.target.checked)}
                      />
                    }
                    label={<Typography variant="body2">Wajib mode layar penuh (Fullscreen)</Typography>}
                  />
                  <TextField
                    size="small"
                    type="number"
                    label="Batas pelanggaran (0 = hanya catat)"
                    value={maxViolations}
                    onChange={(e) => setMaxViolations(Math.max(0, Number(e.target.value) || 0))}
                  />
                  {maxViolations > 0 && (
                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={autoSubmitOnViolation}
                          onChange={(e) => setAutoSubmitOnViolation(e.target.checked)}
                        />
                      }
                      label={
                        <Typography variant="body2">
                          Auto-submit otomatis saat mencapai batas
                        </Typography>
                      }
                    />
                  )}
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
            ) : examsQuery.isError ? (
              <Alert severity="error">Gagal memuat daftar exam aktif.</Alert>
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
                      setProcPage(1);
                      setProcSearch('');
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
                        variant="contained"
                        size="small"
                        onClick={() =>
                          createRevisionMutation.mutate({
                            examId: selectedExamId,
                            blueprint_id: selectedBlueprintId
                              ? Number(selectedBlueprintId)
                              : undefined,
                            seed:
                              selectedBlueprintId && blueprintSeed.trim() !== ''
                                ? Number(blueprintSeed)
                                : undefined,
                          })
                        }
                        disabled={createRevisionMutation.isPending}
                      >
                        {selectedBlueprintId
                          ? '+ Generate Revision dari Blueprint'
                          : '+ Buat Draft Revision Kosong'}
                      </Button>
                    )}
                  </Stack>
                </Stack>

                {isAdmin && activeBlueprints.length > 0 && (
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1.5}
                    sx={{ p: 1.5, borderRadius: 2, bgcolor: '#f8faff', border: '1px solid #dbeafe' }}
                  >
                    <TextField
                      select
                      size="small"
                      label="Assessment Blueprint (Opsional)"
                      value={selectedBlueprintId}
                      onChange={(e) => setSelectedBlueprintId(e.target.value)}
                      sx={{ flex: 1 }}
                    >
                      <MenuItem value="">Tanpa Blueprint (Pilih soal manual)</MenuItem>
                      {activeBlueprints.map((bp) => (
                        <MenuItem key={bp.id} value={String(bp.id)}>
                          {bp.code} • {bp.name} ({bp.rules.length} aturan)
                        </MenuItem>
                      ))}
                    </TextField>
                    {selectedBlueprintId && (
                      <TextField
                        size="small"
                        type="number"
                        label="Seed Acak (Opsional)"
                        value={blueprintSeed}
                        onChange={(e) => setBlueprintSeed(e.target.value)}
                        sx={{ width: { sm: 170 } }}
                      />
                    )}
                  </Stack>
                )}

                {revisionsQuery.isLoading ? (
                  <LoadingState message="Memuat revisions..." />
                ) : revisionsQuery.isError ? (
                  <Alert severity="error">Gagal memuat daftar revisi untuk exam ini.</Alert>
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
                            {rev.blueprint && (
                              <Chip
                                size="small"
                                color="info"
                                variant="outlined"
                                label={`Blueprint #${rev.blueprint}`}
                              />
                            )}
                          </Stack>

                          <Stack direction="row" spacing={1}>
                            {isAdmin && rev.status === 'DRAFT' && (
                              <Button
                                size="small"
                                variant="contained"
                                disabled={
                                  publishRevisionMutation.isPending ||
                                  (selectedQuestionIds.length === 0 && rev.item_count === 0)
                                }
                                onClick={() => publishRevisionMutation.mutate(rev.id)}
                              >
                                {selectedQuestionIds.length > 0
                                  ? `Publish (${selectedQuestionIds.length} soal dipilih)`
                                  : `Publish (${rev.item_count} soal blueprint)`}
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
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 1 }}
                    >
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                        Pilih Soal PUBLISHED untuk Draft Revision ({selectedQuestionIds.length} dipilih • total{' '}
                        {totalPublishedQuestions} soal)
                      </Typography>
                      <TextField
                        size="small"
                        placeholder="Cari soal published..."
                        value={pubSearch}
                        onChange={(e) => {
                          setPubSearch(e.target.value);
                          setPubPage(1);
                        }}
                        sx={{ minWidth: { sm: 220 } }}
                      />
                    </Stack>
                    {!publishedQuestionRows.length ? (
                      <Alert severity="info">
                        Belum ada QuestionVersion berstatus PUBLISHED yang sesuai pencarian.
                      </Alert>
                    ) : (
                      <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
                        <Stack spacing={0.5} sx={{ p: 1.5, maxHeight: 240, overflowY: 'auto' }}>
                          {publishedQuestionRows.map((qv) => (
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
                        <ServerTablePagination
                          count={totalPublishedQuestions}
                          page={pubPage}
                          pageSize={pubPageSize}
                          onPageChange={setPubPage}
                          onPageSizeChange={(nextSize) => {
                            setPubPageSize(nextSize);
                            setPubPage(1);
                          }}
                          rowsPerPageOptions={[10, 20, 50]}
                        />
                      </Box>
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

              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: 520 }}>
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
              </Box>
            </Card>
          )}

          {selectedExamId && (
            <ExamSessionPanel
              examId={selectedExamId}
              isAdmin={isAdmin}
              onFeedback={setFeedback}
            />
          )}

          {selectedExamId && scoreDistributionQuery.data && (
            <ScoreDistributionCard distribution={scoreDistributionQuery.data} />
          )}

          {selectedExamId && (
            <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                sx={{
                  p: 3,
                  pb: 2,
                  justifyContent: 'space-between',
                  alignItems: { sm: 'center' },
                  gap: 1.5,
                }}
              >
                <Stack direction="row" sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <GppMaybeOutlinedIcon color="warning" />
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    Audit Integritas &amp; Proctoring (Exam #{selectedExamId})
                  </Typography>
                  <Chip
                    size="small"
                    variant="outlined"
                    label={`${totalProctoringRows} attempt`}
                  />
                </Stack>
                <TextField
                  size="small"
                  placeholder="Cari peserta..."
                  value={procSearch}
                  onChange={(e) => {
                    setProcSearch(e.target.value);
                    setProcPage(1);
                  }}
                  sx={{ minWidth: { sm: 220 } }}
                />
              </Stack>

              {proctoringQuery.isLoading ? (
                <Box sx={{ p: 3 }}>
                  <LoadingState message="Memuat laporan integritas..." />
                </Box>
              ) : proctoringQuery.isError ? (
                <Box sx={{ px: 3, pb: 3 }}>
                  <Alert severity="error">Gagal memuat laporan integritas peserta.</Alert>
                </Box>
              ) : !proctoringRows.length ? (
                <Box sx={{ px: 3, pb: 3 }}>
                  <Alert severity="info">
                    {debouncedProcSearch
                      ? 'Tidak ada peserta yang cocok dengan pencarian.'
                      : 'Belum ada peserta yang mengerjakan exam ini.'}
                  </Alert>
                </Box>
              ) : (
                <>
                  <Box sx={{ overflowX: 'auto' }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow sx={{ bgcolor: '#f8fafc' }}>
                          <TableCell sx={{ fontWeight: 800 }}>Peserta</TableCell>
                          <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 800 }}>
                            Pelanggaran
                          </TableCell>
                          <TableCell sx={{ fontWeight: 800 }}>Rincian Kejadian</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 800 }}>
                            Skor (%)
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {proctoringRows.map((entry) => {
                          const breakdownEntries = Object.entries(entry.event_breakdown);
                          return (
                            <TableRow key={entry.attempt_id} hover>
                              <TableCell>
                                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                  {entry.full_name || entry.username}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Attempt #{entry.attempt_id}
                                  {entry.institution_name ? ` • ${entry.institution_name}` : ''}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Chip size="small" label={entry.status} variant="outlined" />
                              </TableCell>
                              <TableCell align="right">
                                <Chip
                                  size="small"
                                  label={entry.violation_count}
                                  color={
                                    entry.violation_count >= 3
                                      ? 'error'
                                      : entry.violation_count > 0
                                        ? 'warning'
                                        : 'success'
                                  }
                                  sx={{ fontWeight: 800 }}
                                />
                              </TableCell>
                              <TableCell>
                                {breakdownEntries.length === 0 ? (
                                  <Typography variant="caption" color="text.secondary">
                                    Bersih
                                  </Typography>
                                ) : (
                                  <Stack direction="row" sx={{ gap: 0.5, flexWrap: 'wrap' }}>
                                    {breakdownEntries.map(([evt, count]) => (
                                      <Chip
                                        key={evt}
                                        size="small"
                                        variant="outlined"
                                        label={`${evt}: ${count}`}
                                      />
                                    ))}
                                  </Stack>
                                )}
                              </TableCell>
                              <TableCell align="right">
                                {entry.percentage !== null
                                  ? `${Number(entry.percentage).toFixed(1)}%`
                                  : '-'}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </Box>
                  <ServerTablePagination
                    count={totalProctoringRows}
                    page={procPage}
                    pageSize={procPageSize}
                    onPageChange={setProcPage}
                    onPageSizeChange={(nextSize) => {
                      setProcPageSize(nextSize);
                      setProcPage(1);
                    }}
                  />
                </>
              )}
            </Card>
          )}
        </Stack>
      </Box>
    </Box>
  );
}
