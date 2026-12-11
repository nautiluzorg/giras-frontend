import { useEffect, useState } from 'react';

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
  FormControlLabel,
  IconButton,
  MenuItem,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { ADMIN_ROLES } from '@/core/auth/auth.types';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';
import { useCatalogTaxonomy } from '@/domains/assessment/catalog/hooks/useCatalogTaxonomy';

import { createOrgExam, listOrgExams, updateOrgExam } from '../api/organizationApi';
import OrgExamRevisionsDialog from '../components/OrgExamRevisionsDialog';
import OrgExamSessionsDialog from '../components/OrgExamSessionsDialog';
import { useOrganizationDetail } from '../hooks/useOrganizations';
import { useOrgContextStore } from '../stores/orgContextStore';
import {
  getOrgRoleLabel,
  hasOrgRole,
  ORG_STAFF_ROLES,
  ORG_TEACHING_ROLES,
  type OrganizationRecord,
  type OrgExamRecord,
} from '../types/organization.types';

export default function OrgExamsPage() {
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
    return <LoadingState message="Memuat manajemen ujian institusi..." />;
  }

  if (orgQuery.isError || !orgQuery.data) {
    return (
      <ErrorState
        message={getApiErrorMessage(orgQuery.error, 'Gagal memuat organisasi.') ?? 'Error'}
      />
    );
  }

  return <OrgExamsContent key={orgQuery.data.id} org={orgQuery.data} />;
}

function OrgExamsContent({ org }: { org: OrganizationRecord }) {
  const queryClient = useQueryClient();
  const taxonomyQuery = useCatalogTaxonomy();
  const user = useAuthStore((state) => state.user);
  const isPlatformAdmin = userHasAnyRole(user, ADMIN_ROLES);
  const isStaff = hasOrgRole(org.my_role, ORG_STAFF_ROLES, isPlatformAdmin);
  const canTeach = hasOrgRole(org.my_role, ORG_TEACHING_ROLES, isPlatformAdmin);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [revisionsExam, setRevisionsExam] = useState<OrgExamRecord | null>(null);
  const [sessionsExam, setSessionsExam] = useState<OrgExamRecord | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<OrgExamRecord | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('90');
  const [categoryId, setCategoryId] = useState('');
  const [educationLevelId, setEducationLevelId] = useState('');
  const [examTypeId, setExamTypeId] = useState('');
  const [passingScore, setPassingScore] = useState('');
  const [maxAttempts, setMaxAttempts] = useState('1');
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);
  const [showResultImmediately, setShowResultImmediately] = useState(true);
  const [showExplanation, setShowExplanation] = useState(false);
  const [requireFullscreen, setRequireFullscreen] = useState(false);
  const [disableCopyPaste, setDisableCopyPaste] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState('');

  const examsQuery = useQuery({
    queryKey: ['org-exams', org.id, debouncedSearch, statusFilter, page, pageSize],
    queryFn: () =>
      listOrgExams(org.id, {
        search: debouncedSearch || undefined,
        is_active: statusFilter === 'all' ? undefined : statusFilter === 'active',
        page,
        page_size: pageSize,
      }),
    enabled: isStaff,
    placeholderData: keepPreviousData,
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        duration: Math.max(1, Number(duration) || 60),
        category: categoryId ? Number(categoryId) : null,
        education_level: educationLevelId ? Number(educationLevelId) : null,
        exam_type: examTypeId ? Number(examTypeId) : null,
        passing_score: passingScore.trim() ? passingScore.trim() : null,
        max_attempts: maxAttempts.trim() ? Number(maxAttempts.trim()) : null,
        shuffle_questions: shuffleQuestions,
        shuffle_options: shuffleOptions,
        show_result_immediately: showResultImmediately,
        show_explanation: showExplanation,
        require_fullscreen: requireFullscreen,
        disable_copy_paste: disableCopyPaste,
        is_free: true,
        is_active: isActive,
        assessment_status: 'INSTITUTIONAL_INTERNAL',
      };
      return editing ? updateOrgExam(org.id, editing.id, payload) : createOrgExam(org.id, payload);
    },
    onSuccess: () => {
      setDialogOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['org-exams', org.id] });
    },
    onError: (err) => {
      setFormError(getApiErrorMessage(err, 'Gagal menyimpan ujian institusi.') ?? 'Gagal menyimpan.');
    },
  });

  if (!isStaff) {
    return (
      <Alert severity="warning" sx={{ borderRadius: 3 }}>
        Manajemen ujian institusi hanya dapat diakses oleh staf institusi. Peran Anda:{' '}
        <strong>{getOrgRoleLabel(org.my_role)}</strong>.
      </Alert>
    );
  }

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setDuration('90');
    setCategoryId('');
    setEducationLevelId('');
    setExamTypeId('');
    setPassingScore('');
    setMaxAttempts('1');
    setShuffleQuestions(true);
    setShuffleOptions(true);
    setShowResultImmediately(true);
    setShowExplanation(false);
    setRequireFullscreen(false);
    setDisableCopyPaste(true);
    setIsActive(true);
    setFormError('');
    setDialogOpen(true);
  };

  const openEdit = (exam: OrgExamRecord) => {
    setEditing(exam);
    setTitle(exam.title);
    setDescription(exam.description);
    setDuration(String(exam.duration));
    setCategoryId(exam.category ? String(exam.category) : '');
    setEducationLevelId(exam.education_level ? String(exam.education_level) : '');
    setExamTypeId(exam.exam_type ? String(exam.exam_type) : '');
    setPassingScore(exam.passing_score ?? '');
    setMaxAttempts(exam.max_attempts ? String(exam.max_attempts) : '');
    setShuffleQuestions(exam.shuffle_questions);
    setShuffleOptions(exam.shuffle_options);
    setShowResultImmediately(exam.show_result_immediately);
    setShowExplanation(exam.show_explanation);
    setRequireFullscreen(exam.require_fullscreen);
    setDisableCopyPaste(exam.disable_copy_paste);
    setIsActive(exam.is_active);
    setFormError('');
    setDialogOpen(true);
  };

  const rows = examsQuery.data?.results ?? [];
  const totalCount = examsQuery.data?.count ?? 0;
  const categories = taxonomyQuery.data?.exam_categories ?? [];
  const levels = taxonomyQuery.data?.education_levels ?? [];
  const examTypes = taxonomyQuery.data?.exam_types ?? [];

  return (
    <Box sx={{ pb: 6 }}>
      <PageHeader
        title={`Ujian & Sesi Institusi — ${org.name}`}
        description="Buat paket ujian internal (ORG_ONLY), terbitkan revisi soal, jadwalkan sesi kelas/susulan/remedial, dan buka Live Monitor Pengawas."
      />

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ mb: 2, justifyContent: 'space-between', alignItems: { sm: 'center' } }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <TextField
            size="small"
            placeholder="Cari judul atau deskripsi ujian..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            sx={{ minWidth: 260 }}
          />
          <TextField
            select
            size="small"
            label="Status"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as 'all' | 'active' | 'inactive');
              setPage(1);
            }}
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="all">Semua</MenuItem>
            <MenuItem value="active">Aktif</MenuItem>
            <MenuItem value="inactive">Nonaktif</MenuItem>
          </TextField>
        </Stack>

        {canTeach && (
          <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={openCreate}>
            Buat Ujian Institusi
          </Button>
        )}
      </Stack>

      {examsQuery.isLoading ? (
        <LoadingState message="Memuat daftar ujian institusi..." />
      ) : examsQuery.isError ? (
        <ErrorState
          message={getApiErrorMessage(examsQuery.error, 'Gagal memuat ujian institusi.') ?? 'Error'}
        />
      ) : (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Judul Ujian</TableCell>
                  <TableCell>Klasifikasi &amp; Jenjang</TableCell>
                  <TableCell>Durasi</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Revisi, Sesi &amp; Monitor</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        Belum ada ujian internal institusi.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((exam) => (
                    <TableRow key={exam.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {exam.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {exam.assessment_status_label}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap' }}>
                          {exam.education_level_name && (
                            <Chip size="small" label={exam.education_level_name} />
                          )}
                          {exam.category_name && (
                            <Chip size="small" variant="outlined" label={exam.category_name} />
                          )}
                          {exam.exam_type_name && (
                            <Chip size="small" variant="outlined" label={exam.exam_type_name} />
                          )}
                        </Stack>
                      </TableCell>
                      <TableCell>{exam.duration} menit</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          color={exam.is_active ? 'success' : 'default'}
                          label={exam.is_active ? 'Aktif' : 'Nonaktif'}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.75} sx={{ justifyContent: 'flex-end' }}>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<LayersOutlinedIcon />}
                            onClick={() => setRevisionsExam(exam)}
                          >
                            Revisi Soal
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<EventNoteOutlinedIcon />}
                            onClick={() => setSessionsExam(exam)}
                          >
                            Sesi &amp; Monitor
                          </Button>
                          {canTeach && (
                            <Tooltip title="Edit pengaturan ujian">
                              <IconButton size="small" onClick={() => openEdit(exam)}>
                                <EditOutlinedIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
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

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editing ? `Edit Ujian: ${editing.title}` : 'Buat Ujian Internal Institusi (ORG_ONLY)'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack sx={{ gap: 2, pt: 0.5 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <Alert severity="info">
              Ujian ini bersifat privat khusus anggota <strong>{org.name}</strong> (
              <code>ORG_ONLY</code>) dengan klasifikasi <strong>Ujian Internal Institusi</strong>.
            </Alert>
            <TextField
              required
              label="Judul Ujian"
              placeholder="mis. Penilaian Akhir Semester Matematika XII"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <TextField
              multiline
              minRows={2}
              label="Deskripsi / Petunjuk Ujian"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                select
                fullWidth
                label="Jenjang (Dinamis)"
                value={educationLevelId}
                onChange={(event) => setEducationLevelId(event.target.value)}
              >
                <MenuItem value="">Tidak ditentukan</MenuItem>
                {levels.map((lvl) => (
                  <MenuItem key={lvl.id} value={String(lvl.id)}>
                    {lvl.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                fullWidth
                label="Kategori Ujian (Dinamis)"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
              >
                <MenuItem value="">Tidak ditentukan</MenuItem>
                {categories.map((cat) => (
                  <MenuItem key={cat.id} value={String(cat.id)}>
                    {cat.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                fullWidth
                label="Tipe Asesmen (Dinamis)"
                value={examTypeId}
                onChange={(event) => setExamTypeId(event.target.value)}
              >
                <MenuItem value="">Tidak ditentukan</MenuItem>
                {examTypes.map((et) => (
                  <MenuItem key={et.id} value={String(et.id)}>
                    {et.name}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                required
                type="number"
                fullWidth
                label="Durasi (Menit)"
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
              />
              <TextField
                type="number"
                fullWidth
                label="Maks. Percobaan"
                value={maxAttempts}
                onChange={(event) => setMaxAttempts(event.target.value)}
              />
              <TextField
                type="number"
                fullWidth
                label="KKM / Passing Score (Opsional)"
                value={passingScore}
                onChange={(event) => setPassingScore(event.target.value)}
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ flexWrap: 'wrap' }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={shuffleQuestions}
                    onChange={(event) => setShuffleQuestions(event.target.checked)}
                  />
                }
                label="Acak urutan soal"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={shuffleOptions}
                    onChange={(event) => setShuffleOptions(event.target.checked)}
                  />
                }
                label="Acak urutan opsi"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={showResultImmediately}
                    onChange={(event) => setShowResultImmediately(event.target.checked)}
                  />
                }
                label="Tampilkan skor langsung"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={showExplanation}
                    onChange={(event) => setShowExplanation(event.target.checked)}
                  />
                }
                label="Tampilkan pembahasan"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={requireFullscreen}
                    onChange={(event) => setRequireFullscreen(event.target.checked)}
                  />
                }
                label="Wajib layar penuh"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={disableCopyPaste}
                    onChange={(event) => setDisableCopyPaste(event.target.checked)}
                  />
                }
                label="Blokir salin-tempel"
              />
              {editing && (
                <FormControlLabel
                  control={
                    <Switch
                      checked={isActive}
                      onChange={(event) => setIsActive(event.target.checked)}
                    />
                  }
                  label="Ujian aktif"
                />
              )}
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={saveMutation.isPending}>
            Batal
          </Button>
          <Button
            variant="contained"
            disabled={!title.trim() || saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            {saveMutation.isPending ? 'Menyimpan...' : 'Simpan Ujian'}
          </Button>
        </DialogActions>
      </Dialog>

      <OrgExamRevisionsDialog
        open={Boolean(revisionsExam)}
        orgId={org.id}
        exam={revisionsExam}
        canEdit={canTeach}
        onClose={() => setRevisionsExam(null)}
      />

      <OrgExamSessionsDialog
        open={Boolean(sessionsExam)}
        orgId={org.id}
        exam={sessionsExam}
        canEdit={canTeach}
        onClose={() => setSessionsExam(null)}
      />
    </Box>
  );
}
