import { useEffect, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  MenuItem,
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
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import GradingOutlinedIcon from '@mui/icons-material/GradingOutlined';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams, useSearchParams } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import MathText from '@/components/ui/MathText';
import PageHeader from '@/components/ui/PageHeader';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { ADMIN_ROLES } from '@/core/auth/auth.types';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';

import {
  gradeOrgAttemptResponse,
  listOrgClasses,
  listOrgExams,
  listOrgGradingQueue,
} from '../api/organizationApi';
import { useOrganizationDetail } from '../hooks/useOrganizations';
import { useOrgContextStore } from '../stores/orgContextStore';
import {
  getOrgRoleLabel,
  hasOrgRole,
  ORG_TEACHING_ROLES,
  type GradingFilter,
  type GradingQueueItem,
  type OrganizationRecord,
} from '../types/organization.types';

export default function OrgGradingQueuePage() {
  const params = useParams();
  const orgId = Number(params.orgId);
  const validOrgId = Number.isInteger(orgId) && orgId > 0 ? orgId : null;
  const setActiveOrgId = useOrgContextStore((state) => state.setActiveOrgId);

  useEffect(() => {
    if (validOrgId) {
      setActiveOrgId(validOrgId);
    }
  }, [setActiveOrgId, validOrgId]);

  const orgQuery = useOrganizationDetail(validOrgId);

  if (!validOrgId) {
    return (
      <Alert severity="error" sx={{ borderRadius: 3 }}>
        ID organisasi pada URL tidak valid.
      </Alert>
    );
  }

  if (orgQuery.isLoading) {
    return <LoadingState message="Memuat antrean koreksi uraian..." />;
  }

  if (orgQuery.isError || !orgQuery.data) {
    return (
      <ErrorState
        message={getApiErrorMessage(orgQuery.error, 'Gagal memuat organisasi.') ?? 'Error'}
      />
    );
  }

  return <OrgGradingQueueContent key={orgQuery.data.id} org={orgQuery.data} />;
}

function OrgGradingQueueContent({ org }: { org: OrganizationRecord }) {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useAuthStore((state) => state.user);
  const isPlatformAdmin = userHasAnyRole(user, ADMIN_ROLES);
  const canGrade = hasOrgRole(org.my_role, ORG_TEACHING_ROLES, isPlatformAdmin);

  const sessionIdParam = searchParams.get('session_id') ?? '';
  const parsedSessionId =
    sessionIdParam && /^\d+$/.test(sessionIdParam) ? Number(sessionIdParam) : null;

  const [gradedFilter, setGradedFilter] = useState<GradingFilter>('PENDING');
  const [examFilter, setExamFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [manualOnly, setManualOnly] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [activeItem, setActiveItem] = useState<GradingQueueItem | null>(null);
  const [scoreInput, setScoreInput] = useState('0');
  const [gradingNotes, setGradingNotes] = useState('');
  const [gradeError, setGradeError] = useState('');
  const [successToast, setSuccessToast] = useState('');

  const examsQuery = useQuery({
    queryKey: ['org-exams-options', org.id],
    queryFn: () => listOrgExams(org.id, { page: 1, page_size: 100 }),
    enabled: canGrade,
    staleTime: 60_000,
  });

  const classesQuery = useQuery({
    queryKey: ['org-classes-options', org.id],
    queryFn: () => listOrgClasses(org.id, { page: 1, page_size: 100 }),
    enabled: canGrade,
    staleTime: 60_000,
  });

  const queueQuery = useQuery({
    queryKey: [
      'org-grading-queue',
      org.id,
      parsedSessionId,
      gradedFilter,
      examFilter,
      classFilter,
      manualOnly,
      debouncedSearch,
      page,
      pageSize,
    ],
    queryFn: () =>
      listOrgGradingQueue(org.id, {
        session_id: parsedSessionId,
        exam_id: examFilter ? Number(examFilter) : undefined,
        class_group_id: classFilter ? Number(classFilter) : undefined,
        graded_filter: gradedFilter,
        manual_only: manualOnly,
        search: debouncedSearch || undefined,
        page,
        page_size: pageSize,
      }),
    enabled: canGrade,
    placeholderData: keepPreviousData,
  });

  const gradeMutation = useMutation({
    mutationFn: () => {
      if (!activeItem) throw new Error('Item tidak valid');
      const numericScore = Number(scoreInput);
      const maxWeight = Number(activeItem.max_weight) || 1;
      return gradeOrgAttemptResponse(org.id, activeItem.attempt_id, activeItem.id, {
        score: numericScore,
        is_correct: numericScore >= maxWeight,
        grading_notes: gradingNotes.trim(),
      });
    },
    onSuccess: (res) => {
      setSuccessToast(
        `Nilai tersimpan untuk ${activeItem?.participant_full_name}. Skor total attempt diperbarui menjadi ${res.score.percentage}%.`,
      );
      setActiveItem(null);
      setGradeError('');
      void queryClient.invalidateQueries({ queryKey: ['org-grading-queue', org.id] });
    },
    onError: (err) => {
      setGradeError(
        getApiErrorMessage(err, 'Gagal menyimpan skor koreksi manual.') ?? 'Gagal menilai.',
      );
    },
  });

  if (!canGrade) {
    return (
      <Alert severity="warning" sx={{ borderRadius: 3 }}>
        Antrean koreksi uraian hanya dapat diakses oleh Guru / Tutor atau Admin Institusi. Peran
        Anda: <strong>{getOrgRoleLabel(org.my_role)}</strong>.
      </Alert>
    );
  }

  const openGradeDialog = (item: GradingQueueItem) => {
    setActiveItem(item);
    setScoreInput(item.graded_at ? String(Number(item.score)) : '');
    setGradingNotes(item.grading_notes ?? '');
    setGradeError('');
  };

  const summary = queueQuery.data?.summary;
  const rows = queueQuery.data?.results ?? [];
  const totalCount = queueQuery.data?.count ?? 0;
  const exams = examsQuery.data?.results ?? [];
  const classes = classesQuery.data?.results ?? [];

  const maxWeightNum = activeItem ? Number(activeItem.max_weight) || 1 : 1;

  return (
    <Box sx={{ pb: 6 }}>
      <PageHeader
        title={`Antrean Koreksi Uraian — ${org.name}`}
        description="Periksa dan berikan skor manual untuk jawaban soal uraian (ESSAY) siswa secara terisolasi per institusi. Setiap perubahan skor otomatis memperbarui nilai attempt dan tercatat di Audit Log."
      />

      {parsedSessionId && (
        <Alert
          severity="info"
          sx={{ mb: 2, borderRadius: 3 }}
          action={
            <Button
              size="small"
              onClick={() => {
                searchParams.delete('session_id');
                setSearchParams(searchParams);
              }}
            >
              Tampilkan Semua Sesi
            </Button>
          }
        >
          Menampilkan antrean khusus untuk <strong>Sesi #{parsedSessionId}</strong>.
        </Alert>
      )}

      {successToast && (
        <Alert
          severity="success"
          onClose={() => setSuccessToast('')}
          sx={{ mb: 2.5, borderRadius: 3 }}
        >
          {successToast}
        </Alert>
      )}

      {/* Summary KPI */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
            <CardContent sx={{ p: 2.25 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                Total Jawaban dalam Filter
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 900, color: '#0f172a', mt: 0.5 }}>
                {summary?.total_count ?? 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #fde68a', bgcolor: '#fffbeb' }}>
            <CardContent sx={{ p: 2.25 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#92400e' }}>
                Menunggu Koreksi (Pending)
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 900, color: '#b45309', mt: 0.5 }}>
                {summary?.pending_count ?? 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #bbf7d0', bgcolor: '#f0fdf4' }}>
            <CardContent sx={{ p: 2.25 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#166534' }}>
                Sudah Dinilai (Graded)
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 900, color: '#15803d', mt: 0.5 }}>
                {summary?.graded_count ?? 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={1.5}
        sx={{ mb: 2, flexWrap: 'wrap', alignItems: { md: 'center' } }}
      >
        <TextField
          size="small"
          placeholder="Cari nama siswa, soal, atau jawaban..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 240 }}
        />
        <TextField
          select
          size="small"
          label="Status Koreksi"
          value={gradedFilter}
          onChange={(event) => {
            setGradedFilter(event.target.value as GradingFilter);
            setPage(1);
          }}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="PENDING">Belum Dinilai</MenuItem>
          <MenuItem value="GRADED">Sudah Dinilai</MenuItem>
          <MenuItem value="ALL">Semua</MenuItem>
        </TextField>
        {!parsedSessionId && (
          <TextField
            select
            size="small"
            label="Filter Ujian"
            value={examFilter}
            onChange={(event) => {
              setExamFilter(event.target.value);
              setPage(1);
            }}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">Semua Ujian</MenuItem>
            {exams.map((exam) => (
              <MenuItem key={exam.id} value={String(exam.id)}>
                {exam.title}
              </MenuItem>
            ))}
          </TextField>
        )}
        <TextField
          select
          size="small"
          label="Filter Kelas"
          value={classFilter}
          onChange={(event) => {
            setClassFilter(event.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 170 }}
        >
          <MenuItem value="">Semua Kelas</MenuItem>
          {classes.map((cls) => (
            <MenuItem key={cls.id} value={String(cls.id)}>
              {cls.code} &mdash; {cls.name}
            </MenuItem>
          ))}
        </TextField>
        <FormControlLabel
          control={
            <Switch
              size="small"
              checked={manualOnly}
              onChange={(event) => {
                setManualOnly(event.target.checked);
                setPage(1);
              }}
            />
          }
          label={<Typography variant="body2">Khusus Uraian / Manual</Typography>}
        />
      </Stack>

      {queueQuery.isLoading ? (
        <LoadingState message="Memuat antrean koreksi..." />
      ) : queueQuery.isError ? (
        <ErrorState
          message={getApiErrorMessage(queueQuery.error, 'Gagal memuat antrean koreksi.') ?? 'Error'}
        />
      ) : (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Peserta &amp; Kelas</TableCell>
                  <TableCell>Ujian / Sesi</TableCell>
                  <TableCell>Soal &amp; Jawaban Siswa</TableCell>
                  <TableCell>Skor</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Aksi</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        Tidak ada jawaban yang menunggu koreksi pada filter ini.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((item) => (
                    <TableRow key={item.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {item.participant_full_name || item.participant_username}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.class_group_name || 'Tanpa kelas'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {item.exam_title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.session_code ? `Sesi ${item.session_code}` : 'Attempt reguler'} &bull; No.{' '}
                          {item.question_order}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ maxWidth: 360 }}>
                        <Box
                          sx={{
                            fontSize: 12,
                            color: '#475569',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <MathText text={item.question_text} />
                        </Box>
                        <Typography
                          variant="body2"
                          sx={{
                            mt: 0.5,
                            fontWeight: 500,
                            color: '#0f172a',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                          }}
                        >
                          {item.answer_text || '(Kosong)'}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                        {item.graded_at
                          ? `${Number(item.score)} / ${Number(item.max_weight)}`
                          : `- / ${Number(item.max_weight)}`}
                      </TableCell>
                      <TableCell>
                        {item.graded_at ? (
                          <Chip
                            size="small"
                            color="success"
                            icon={<CheckCircleOutlineOutlinedIcon />}
                            label={`Dinilai (${item.graded_by_username || 'Staf'})`}
                          />
                        ) : (
                          <Chip size="small" color="warning" label="Menunggu" />
                        )}
                      </TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          variant={item.graded_at ? 'outlined' : 'contained'}
                          startIcon={<GradingOutlinedIcon />}
                          onClick={() => openGradeDialog(item)}
                        >
                          {item.graded_at ? 'Ubah Nilai' : 'Beri Nilai'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Box>
          <ServerTablePagination
            count={totalCount}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(next) => {
              setPageSize(next);
              setPage(1);
            }}
          />
        </Card>
      )}

      {/* Manual Grading Dialog */}
      <Dialog
        open={Boolean(activeItem)}
        onClose={() => !gradeMutation.isPending && setActiveItem(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          Koreksi Jawaban &mdash; {activeItem?.participant_full_name} (No.{' '}
          {activeItem?.question_order})
        </DialogTitle>
        <DialogContent dividers>
          {activeItem && (
            <Stack sx={{ gap: 2 }}>
              {gradeError && <Alert severity="error">{gradeError}</Alert>}

              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                  Pertanyaan ({activeItem.question_type} &bull; Bobot Maksimal: {maxWeightNum})
                </Typography>
                <Box sx={{ p: 2, mt: 0.5, borderRadius: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <MathText text={activeItem.question_text} />
                </Box>
              </Box>

              {activeItem.expected_answer && (
                <Alert severity="info">
                  <strong>Pedoman / Kunci Jawaban:</strong> {activeItem.expected_answer}
                </Alert>
              )}

              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                  Jawaban Siswa
                </Typography>
                <Box
                  sx={{
                    p: 2,
                    mt: 0.5,
                    borderRadius: 2,
                    bgcolor: '#fff',
                    border: '1px solid #cbd5e1',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  <Typography variant="body2">
                    {activeItem.answer_text || '(Siswa tidak mengisi jawaban)'}
                  </Typography>
                </Box>
              </Box>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' } }}>
                <TextField
                  required
                  type="number"
                  label={`Skor (0 s.d. ${maxWeightNum})`}
                  slotProps={{ htmlInput: { min: 0, max: maxWeightNum, step: '0.5' } }}
                  value={scoreInput}
                  onChange={(event) => setScoreInput(event.target.value)}
                  sx={{ width: { xs: '100%', sm: 220 } }}
                />
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
                  {[0, 0.5, 0.75, 1].map((ratio) => {
                    const val = Math.round(maxWeightNum * ratio * 100) / 100;
                    return (
                      <Chip
                        key={ratio}
                        clickable
                        variant="outlined"
                        color="primary"
                        label={`${Math.round(ratio * 100)}% (${val})`}
                        onClick={() => setScoreInput(String(val))}
                      />
                    );
                  })}
                </Stack>
              </Stack>

              <TextField
                multiline
                minRows={2}
                label="Catatan Korektor / Umpan Balik (Opsional)"
                placeholder="mis. Langkah penyelesaian sudah tepat, namun satuan akhir belum dituliskan."
                value={gradingNotes}
                onChange={(event) => setGradingNotes(event.target.value)}
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setActiveItem(null)} disabled={gradeMutation.isPending}>
            Batal
          </Button>
          <Button
            variant="contained"
            disabled={
              scoreInput === '' ||
              Number.isNaN(Number(scoreInput)) ||
              Number(scoreInput) < 0 ||
              Number(scoreInput) > maxWeightNum ||
              gradeMutation.isPending
            }
            onClick={() => gradeMutation.mutate()}
          >
            {gradeMutation.isPending ? 'Menyimpan...' : 'Simpan Nilai'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
