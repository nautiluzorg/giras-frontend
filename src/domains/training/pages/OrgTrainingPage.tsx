import { useEffect, useMemo, useState } from 'react';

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
  Grid,
  IconButton,
  MenuItem,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import GroupAddOutlinedIcon from '@mui/icons-material/GroupAddOutlined';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { ADMIN_ROLES } from '@/core/auth/auth.types';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';
import {
  listOrgBranches,
  listOrgClasses,
  listOrgExams,
  listOrgMembers,
} from '@/domains/organization/api/organizationApi';
import { useOrganizationDetail } from '@/domains/organization/hooks/useOrganizations';
import { useOrgContextStore } from '@/domains/organization/stores/orgContextStore';
import {
  hasOrgRole,
  ORG_TRAINER_ROLES,
  type OrganizationRecord,
} from '@/domains/organization/types/organization.types';

import {
  createTrainingModule,
  createTrainingProgram,
  deleteTrainingEnrollment,
  deleteTrainingModule,
  listTrainingEnrollments,
  listTrainingModules,
  listTrainingPrograms,
  updateTrainingEnrollment,
  updateTrainingProgram,
} from '../api/trainingApi';
import EnrollParticipantsDialog from '../components/EnrollParticipantsDialog';
import TrainingAnalyticsCertificatesTab from '../components/TrainingAnalyticsCertificatesTab';
import {
  formatGainDelta,
  getEnrollmentStatusColor,
  getTrainingProgramStatusColor,
  TRAINING_ENROLLMENT_STATUS_OPTIONS,
  TRAINING_MODULE_TYPE_OPTIONS,
  TRAINING_PROGRAM_STATUS_OPTIONS,
  type TrainingEnrollmentRecord,
  type TrainingEnrollmentStatus,
  type TrainingModuleType,
  type TrainingProgramRecord,
  type TrainingProgramStatus,
} from '../types/training.types';

export default function OrgTrainingPage() {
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
    return <LoadingState message="Memuat Portal Program Training & Kursus..." />;
  }

  if (orgQuery.isError || !orgQuery.data) {
    return (
      <ErrorState
        message={getApiErrorMessage(orgQuery.error, 'Organisasi tidak ditemukan atau akses ditolak.')}
      />
    );
  }

  return <OrgTrainingWorkspace org={orgQuery.data} />;
}

function OrgTrainingWorkspace({ org }: { org: OrganizationRecord }) {
  const user = useAuthStore((state) => state.user);
  const isPlatformAdmin = userHasAnyRole(user, ADMIN_ROLES);
  const canManageTraining = hasOrgRole(org.my_role, ORG_TRAINER_ROLES, isPlatformAdmin);
  const queryClient = useQueryClient();

  const [progPage, setProgPage] = useState(1);
  const [progPageSize, setProgPageSize] = useState(10);
  const [progStatusFilter, setProgStatusFilter] = useState<TrainingProgramStatus | ''>('');
  const [progSearch, setProgSearch] = useState('');
  const debouncedProgSearch = useDebouncedValue(progSearch, 300);

  const [selectedProgId, setSelectedProgId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Program dialog state
  const [progDialogOpen, setProgDialogOpen] = useState(false);
  const [editingProg, setEditingProg] = useState<TrainingProgramRecord | null>(null);
  const [progCode, setProgCode] = useState('');
  const [progTitle, setProgTitle] = useState('');
  const [progCategory, setProgCategory] = useState('');
  const [progLevel, setProgLevel] = useState('');
  const [progBranchId, setProgBranchId] = useState<number | ''>('');
  const [progStatus, setProgStatus] = useState<TrainingProgramStatus>('ACTIVE');
  const [progPreExamId, setProgPreExamId] = useState<number | ''>('');
  const [progPostExamId, setProgPostExamId] = useState<number | ''>('');
  const [progPassingPct, setProgPassingPct] = useState('70');
  const [progDesc, setProgDesc] = useState('');
  const [savingProg, setSavingProg] = useState(false);

  // Module dialog state
  const [modDialogOpen, setModDialogOpen] = useState(false);
  const [modOrder, setModOrder] = useState('1');
  const [modTitle, setModTitle] = useState('');
  const [modType, setModType] = useState<TrainingModuleType>('QUIZ');
  const [modExamId, setModExamId] = useState<number | ''>('');
  const [modMinPct, setModMinPct] = useState('70');
  const [modDesc, setModDesc] = useState('');
  const [savingMod, setSavingMod] = useState(false);

  // Enrollments pagination & dialogs
  const [enrPage, setEnrPage] = useState(1);
  const [enrPageSize, setEnrPageSize] = useState(15);
  const [enrStatusFilter, setEnrStatusFilter] = useState<TrainingEnrollmentStatus | ''>('');
  const [enrSearch, setEnrSearch] = useState('');
  const debouncedEnrSearch = useDebouncedValue(enrSearch, 300);
  const [enrollDialogOpen, setEnrollDialogOpen] = useState(false);

  // Edit enrollment dialog
  const [editingEnr, setEditingEnr] = useState<TrainingEnrollmentRecord | null>(null);
  const [enrStatusVal, setEnrStatusVal] = useState<TrainingEnrollmentStatus>('ENROLLED');
  const [enrLevelVal, setEnrLevelVal] = useState('');
  const [enrNotesVal, setEnrNotesVal] = useState('');
  const [savingEnr, setSavingEnr] = useState(false);

  const branchesQuery = useQuery({
    queryKey: ['organizations', org.id, 'branches'],
    queryFn: () => listOrgBranches(org.id),
    enabled: canManageTraining,
  });

  const examsQuery = useQuery({
    queryKey: ['organizations', org.id, 'exams', { page_size: 100 }],
    queryFn: () => listOrgExams(org.id, { page_size: 100 }),
    enabled: canManageTraining,
  });

  const classesQuery = useQuery({
    queryKey: ['organizations', org.id, 'classes', { page_size: 100 }],
    queryFn: () => listOrgClasses(org.id, { page_size: 100 }),
    enabled: canManageTraining,
  });

  const membersQuery = useQuery({
    queryKey: ['organizations', org.id, 'members', { page_size: 100 }],
    queryFn: () => listOrgMembers(org.id, { page_size: 100 }),
    enabled: canManageTraining,
  });

  const programsQuery = useQuery({
    queryKey: [
      'training',
      org.id,
      'programs',
      {
        page: progPage,
        page_size: progPageSize,
        status: progStatusFilter,
        search: debouncedProgSearch,
      },
    ],
    queryFn: () =>
      listTrainingPrograms(org.id, {
        page: progPage,
        page_size: progPageSize,
        status: progStatusFilter || undefined,
        search: debouncedProgSearch || undefined,
      }),
    placeholderData: keepPreviousData,
    enabled: canManageTraining,
  });

  const programs = useMemo(() => programsQuery.data?.results ?? [], [programsQuery.data]);

  const selectedProgram = useMemo(() => {
    if (selectedProgId) {
      const found = programs.find((p) => p.id === selectedProgId);
      if (found) return found;
    }
    return programs[0] ?? null;
  }, [programs, selectedProgId]);

  const activeProgId = selectedProgram?.id ?? null;

  const modulesQuery = useQuery({
    queryKey: ['training', org.id, 'program', activeProgId, 'modules'],
    queryFn: () => listTrainingModules(org.id, activeProgId as number),
    enabled: canManageTraining && activeProgId !== null,
  });

  const enrollmentsQuery = useQuery({
    queryKey: [
      'training',
      org.id,
      'program',
      activeProgId,
      'enrollments',
      {
        page: enrPage,
        page_size: enrPageSize,
        status: enrStatusFilter,
        search: debouncedEnrSearch,
      },
    ],
    queryFn: () =>
      listTrainingEnrollments(org.id, activeProgId as number, {
        page: enrPage,
        page_size: enrPageSize,
        status: enrStatusFilter || undefined,
        search: debouncedEnrSearch || undefined,
      }),
    placeholderData: keepPreviousData,
    enabled: canManageTraining && activeProgId !== null,
  });

  if (!canManageTraining) {
    return (
      <Alert severity="warning" sx={{ borderRadius: 3 }}>
        Portal Manajemen Program Training hanya dapat diakses oleh role{' '}
        <strong>Instruktur / Trainer</strong>, <strong>Guru</strong>, <strong>Pimpinan</strong>,
        atau <strong>Admin Institusi</strong>.
      </Alert>
    );
  }

  const openCreateProgDialog = () => {
    setEditingProg(null);
    setProgCode('');
    setProgTitle('');
    setProgCategory('');
    setProgLevel('');
    setProgBranchId('');
    setProgStatus('ACTIVE');
    setProgPreExamId('');
    setProgPostExamId('');
    setProgPassingPct('70');
    setProgDesc('');
    setProgDialogOpen(true);
  };

  const openEditProgDialog = (prog: TrainingProgramRecord) => {
    setEditingProg(prog);
    setProgCode(prog.code);
    setProgTitle(prog.title);
    setProgCategory(prog.category_label);
    setProgLevel(prog.level_label);
    setProgBranchId(prog.branch ?? '');
    setProgStatus(prog.status);
    setProgPreExamId(prog.pre_test_exam ?? '');
    setProgPostExamId(prog.post_test_exam ?? '');
    setProgPassingPct(prog.passing_percentage);
    setProgDesc(prog.description);
    setProgDialogOpen(true);
  };

  const handleSaveProgram = async () => {
    if (!progCode.trim() || !progTitle.trim()) {
      setErrorMsg('Kode dan judul program pelatihan wajib diisi.');
      return;
    }
    setSavingProg(true);
    setErrorMsg('');
    try {
      const payload = {
        code: progCode.trim(),
        title: progTitle.trim(),
        category_label: progCategory.trim(),
        level_label: progLevel.trim(),
        branch: progBranchId ? Number(progBranchId) : null,
        status: progStatus,
        pre_test_exam: progPreExamId ? Number(progPreExamId) : null,
        post_test_exam: progPostExamId ? Number(progPostExamId) : null,
        passing_percentage: Number(progPassingPct) || 70,
        description: progDesc.trim(),
      };
      if (editingProg) {
        await updateTrainingProgram(org.id, editingProg.id, payload);
        setFeedback(`Program pelatihan ${payload.code} diperbarui.`);
      } else {
        const created = await createTrainingProgram(org.id, payload);
        setSelectedProgId(created.id);
        setFeedback(`Program pelatihan ${created.code} dibuat.`);
      }
      setProgDialogOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['training', org.id, 'programs'] });
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Gagal menyimpan program pelatihan.') ??
          'Gagal menyimpan program pelatihan.',
      );
    } finally {
      setSavingProg(false);
    }
  };

  const handleSaveModule = async () => {
    if (!activeProgId || !modTitle.trim()) {
      setErrorMsg('Judul modul pelatihan wajib diisi.');
      return;
    }
    setSavingMod(true);
    setErrorMsg('');
    try {
      await createTrainingModule(org.id, activeProgId, {
        module_order: Math.max(1, Number(modOrder) || 1),
        title: modTitle.trim(),
        module_type: modType,
        exam: modExamId ? Number(modExamId) : null,
        min_passing_percentage: modMinPct.trim() ? Number(modMinPct) : null,
        description: modDesc.trim(),
        is_required: true,
      });
      setModDialogOpen(false);
      setModTitle('');
      setModDesc('');
      setFeedback('Modul pelatihan berhasil ditambahkan.');
      void queryClient.invalidateQueries({
        queryKey: ['training', org.id, 'program', activeProgId, 'modules'],
      });
      void queryClient.invalidateQueries({ queryKey: ['training', org.id, 'programs'] });
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Gagal menambahkan modul pelatihan.') ??
          'Gagal menambahkan modul pelatihan.',
      );
    } finally {
      setSavingMod(false);
    }
  };

  const handleDeleteModule = async (moduleId: number) => {
    if (!activeProgId) return;
    setErrorMsg('');
    try {
      await deleteTrainingModule(org.id, activeProgId, moduleId);
      setFeedback('Modul pelatihan dihapus.');
      void queryClient.invalidateQueries({
        queryKey: ['training', org.id, 'program', activeProgId, 'modules'],
      });
      void queryClient.invalidateQueries({ queryKey: ['training', org.id, 'programs'] });
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Gagal menghapus modul pelatihan.') ??
          'Gagal menghapus modul pelatihan.',
      );
    }
  };

  const handleUpdateEnrollment = async () => {
    if (!activeProgId || !editingEnr) return;
    setSavingEnr(true);
    setErrorMsg('');
    try {
      await updateTrainingEnrollment(org.id, activeProgId, editingEnr.id, {
        status: enrStatusVal,
        participant_level: enrLevelVal.trim(),
        notes: enrNotesVal.trim(),
      });
      setEditingEnr(null);
      setFeedback('Status peserta pelatihan diperbarui.');
      void queryClient.invalidateQueries({
        queryKey: ['training', org.id, 'program', activeProgId, 'enrollments'],
      });
      void queryClient.invalidateQueries({
        queryKey: ['training', org.id, 'program', activeProgId, 'analytics'],
      });
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Gagal memperbarui status peserta.') ??
          'Gagal memperbarui status peserta.',
      );
    } finally {
      setSavingEnr(false);
    }
  };

  const handleDeleteEnrollment = async (enrollmentId: number) => {
    if (!activeProgId) return;
    setErrorMsg('');
    try {
      await deleteTrainingEnrollment(org.id, activeProgId, enrollmentId);
      setFeedback('Peserta dihapus dari program pelatihan.');
      void queryClient.invalidateQueries({
        queryKey: ['training', org.id, 'program', activeProgId, 'enrollments'],
      });
      void queryClient.invalidateQueries({ queryKey: ['training', org.id, 'programs'] });
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Gagal menghapus peserta dari program.') ??
          'Gagal menghapus peserta dari program.',
      );
    }
  };

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' } }}
      >
        <PageHeader
          title={`Program Training & Kursus • ${org.name}`}
          description="Kelola program pelatihan, Pre-Test & Post-Test, modul CBT/Non-CBT, peserta, analitik Learning Gain, dan Sertifikat Internal Non-Resmi."
        />
        <Button
          variant="contained"
          startIcon={<AddOutlinedIcon />}
          onClick={openCreateProgDialog}
          sx={{ flexShrink: 0 }}
        >
          Buat Program Training
        </Button>
      </Stack>

      {feedback && (
        <Alert severity="success" onClose={() => setFeedback('')}>
          {feedback}
        </Alert>
      )}
      {errorMsg && (
        <Alert severity="error" onClose={() => setErrorMsg('')}>
          {errorMsg}
        </Alert>
      )}

      {/* Program List */}
      <Card variant="outlined" sx={{ borderRadius: 3 }}>
        <CardContent>
          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                size="small"
                label="Cari kode / judul / bidang"
                value={progSearch}
                onChange={(e) => {
                  setProgSearch(e.target.value);
                  setProgPage(1);
                }}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                size="small"
                label="Status Program"
                value={progStatusFilter}
                onChange={(e) => {
                  setProgStatusFilter(e.target.value as TrainingProgramStatus | '');
                  setProgPage(1);
                }}
                fullWidth
              >
                <MenuItem value="">Semua Status</MenuItem>
                {TRAINING_PROGRAM_STATUS_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>

          {programsQuery.isLoading ? (
            <LoadingState message="Memuat daftar program pelatihan..." />
          ) : programsQuery.isError ? (
            <ErrorState message={getApiErrorMessage(programsQuery.error)} />
          ) : programs.length === 0 ? (
            <Alert severity="info">
              Belum ada program pelatihan di organisasi ini. Klik{' '}
              <strong>Buat Program Training</strong> untuk memulai.
            </Alert>
          ) : (
            <>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Program Pelatihan</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Bidang / Level</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Ambang</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Modul</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Peserta</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>
                        Aksi
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {programs.map((prog) => (
                      <TableRow
                        key={prog.id}
                        hover
                        selected={selectedProgram?.id === prog.id}
                        onClick={() => {
                          setSelectedProgId(prog.id);
                          setEnrPage(1);
                        }}
                        sx={{ cursor: 'pointer' }}
                      >
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {prog.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {prog.code}
                            {prog.branch_name ? ` • ${prog.branch_name}` : ''}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {prog.category_label || '-'}
                          {prog.level_label ? ` • ${prog.level_label}` : ''}
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={prog.status_label}
                            color={getTrainingProgramStatusColor(prog.status)}
                          />
                        </TableCell>
                        <TableCell>{prog.passing_percentage}%</TableCell>
                        <TableCell>{prog.module_count}</TableCell>
                        <TableCell>{prog.enrollment_count}</TableCell>
                        <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                          <Tooltip title="Edit program">
                            <IconButton size="small" onClick={() => openEditProgDialog(prog)}>
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <ServerTablePagination
                count={programsQuery.data?.count ?? 0}
                page={progPage}
                pageSize={progPageSize}
                onPageChange={setProgPage}
                onPageSizeChange={(size) => {
                  setProgPageSize(size);
                  setProgPage(1);
                }}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Selected Program Workspace */}
      {selectedProgram && (
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent>
            <Box sx={{ mb: 1.5 }}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                {selectedProgram.title}{' '}
                <Chip size="small" label={selectedProgram.code} sx={{ ml: 0.75 }} />
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Pre-Test: <strong>{selectedProgram.pre_test_exam_title ?? 'Belum diatur'}</strong>{' '}
                &bull; Post-Test:{' '}
                <strong>{selectedProgram.post_test_exam_title ?? 'Belum diatur'}</strong> &bull;
                Ambang: <strong>{selectedProgram.passing_percentage}%</strong>
              </Typography>
            </Box>

            <Tabs
              value={activeTab}
              onChange={(_e, next) => setActiveTab(next)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{ borderBottom: '1px solid #e2e8f0', mb: 2.5 }}
            >
              <Tab label={`Modul Pelatihan (${modulesQuery.data?.length ?? 0})`} />
              <Tab label={`Peserta (${enrollmentsQuery.data?.count ?? 0})`} />
              <Tab label="Learning Gain & Sertifikat Internal" />
            </Tabs>

            {/* Tab 0: Modules */}
            {activeTab === 0 && (
              <Stack spacing={2}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<AddOutlinedIcon />}
                    onClick={() => {
                      setModOrder(String((modulesQuery.data?.length ?? 0) + 1));
                      setModTitle('');
                      setModType('QUIZ');
                      setModExamId('');
                      setModMinPct('70');
                      setModDesc('');
                      setModDialogOpen(true);
                    }}
                  >
                    Tambah Modul
                  </Button>
                </Box>

                {modulesQuery.isLoading ? (
                  <LoadingState message="Memuat daftar modul..." />
                ) : modulesQuery.isError ? (
                  <Alert severity="error">Gagal memuat daftar modul pelatihan.</Alert>
                ) : (modulesQuery.data?.length ?? 0) === 0 ? (
                  <Alert severity="info">
                    Belum ada modul pelatihan. Tambahkan kuis modul CBT maupun evaluasi praktik
                    non-CBT.
                  </Alert>
                ) : (
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 700, width: 70 }}>Urutan</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Judul Modul</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Jenis</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Exam CBT</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Ambang</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>
                            Aksi
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {(modulesQuery.data ?? []).map((mod) => (
                          <TableRow key={mod.id}>
                            <TableCell sx={{ fontWeight: 700 }}>#{mod.module_order}</TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                {mod.title}
                              </Typography>
                              {mod.description && (
                                <Typography variant="caption" color="text.secondary">
                                  {mod.description}
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell>
                              <Chip size="small" label={mod.module_type_label} variant="outlined" />
                            </TableCell>
                            <TableCell>{mod.exam_title ?? '-'}</TableCell>
                            <TableCell>
                              {mod.min_passing_percentage ? `${mod.min_passing_percentage}%` : '-'}
                            </TableCell>
                            <TableCell align="right">
                              <IconButton
                                size="small"
                                color="error"
                                aria-label={`Hapus modul ${mod.title}`}
                                onClick={() => handleDeleteModule(mod.id)}
                              >
                                <DeleteOutlineOutlinedIcon fontSize="small" />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Stack>
            )}

            {/* Tab 1: Enrollments */}
            {activeTab === 1 && (
              <Stack spacing={2}>
                <Stack
                  direction={{ xs: 'column', md: 'row' }}
                  spacing={1.5}
                  sx={{
                    justifyContent: 'space-between',
                    alignItems: { xs: 'stretch', md: 'center' },
                  }}
                >
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                    <TextField
                      size="small"
                      label="Cari peserta"
                      value={enrSearch}
                      onChange={(e) => {
                        setEnrSearch(e.target.value);
                        setEnrPage(1);
                      }}
                    />
                    <TextField
                      select
                      size="small"
                      label="Status"
                      value={enrStatusFilter}
                      onChange={(e) => {
                        setEnrStatusFilter(e.target.value as TrainingEnrollmentStatus | '');
                        setEnrPage(1);
                      }}
                      sx={{ minWidth: 180 }}
                    >
                      <MenuItem value="">Semua Status</MenuItem>
                      {TRAINING_ENROLLMENT_STATUS_OPTIONS.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Stack>

                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<GroupAddOutlinedIcon />}
                    onClick={() => setEnrollDialogOpen(true)}
                  >
                    Daftarkan Peserta / Batch
                  </Button>
                </Stack>

                {enrollmentsQuery.isLoading ? (
                  <LoadingState message="Memuat peserta terdaftar..." />
                ) : enrollmentsQuery.isError ? (
                  <Alert severity="error">Gagal memuat daftar peserta terdaftar.</Alert>
                ) : (enrollmentsQuery.data?.results.length ?? 0) === 0 ? (
                  <Alert severity="info">
                    Belum ada peserta terdaftar pada program ini. Klik{' '}
                    <strong>Daftarkan Peserta / Batch</strong>.
                  </Alert>
                ) : (
                  <>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 700 }}>Peserta</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Batch / Level</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Pre → Post (Delta)</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700 }}>
                              Aksi
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {(enrollmentsQuery.data?.results ?? []).map((enr) => (
                            <TableRow key={enr.id} hover>
                              <TableCell>
                                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                  {enr.full_name}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {enr.username} • {enr.email}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                {enr.class_group_name || '-'}
                                {enr.participant_level ? ` • ${enr.participant_level}` : ''}
                              </TableCell>
                              <TableCell>
                                <Chip
                                  size="small"
                                  label={enr.status_label}
                                  color={getEnrollmentStatusColor(enr.status)}
                                />
                              </TableCell>
                              <TableCell>
                                {enr.pre_test_percentage !== null
                                  ? `${enr.pre_test_percentage.toFixed(1)}%`
                                  : '-'}{' '}
                                →{' '}
                                {enr.post_test_percentage !== null
                                  ? `${enr.post_test_percentage.toFixed(1)}%`
                                  : '-'}{' '}
                                <strong>({formatGainDelta(enr.score_delta_percentage)})</strong>
                              </TableCell>
                              <TableCell align="right">
                                <Tooltip title="Edit status / level peserta">
                                  <IconButton
                                    size="small"
                                    onClick={() => {
                                      setEditingEnr(enr);
                                      setEnrStatusVal(enr.status);
                                      setEnrLevelVal(enr.participant_level);
                                      setEnrNotesVal(enr.notes);
                                    }}
                                  >
                                    <EditOutlinedIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Hapus peserta dari program">
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => handleDeleteEnrollment(enr.id)}
                                  >
                                    <DeleteOutlineOutlinedIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                    <ServerTablePagination
                      count={enrollmentsQuery.data?.count ?? 0}
                      page={enrPage}
                      pageSize={enrPageSize}
                      onPageChange={setEnrPage}
                      onPageSizeChange={(size) => {
                        setEnrPageSize(size);
                        setEnrPage(1);
                      }}
                    />
                  </>
                )}
              </Stack>
            )}

            {/* Tab 2: Analytics & Certificates */}
            {activeTab === 2 && (
              <TrainingAnalyticsCertificatesTab
                orgId={org.id}
                program={selectedProgram}
                classGroups={classesQuery.data?.results ?? []}
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* Dialog Buat/Edit Program */}
      <Dialog
        open={progDialogOpen}
        onClose={() => setProgDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editingProg ? `Edit Program • ${editingProg.code}` : 'Buat Program Training Baru'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                label="Kode Program"
                value={progCode}
                onChange={(e) => setProgCode(e.target.value)}
                required
                fullWidth
                placeholder="Mis. SQL-PRO-01"
              />
              <TextField
                label="Ambang Lulus (%)"
                type="number"
                value={progPassingPct}
                onChange={(e) => setProgPassingPct(e.target.value)}
                sx={{ width: { sm: 160 } }}
                slotProps={{ htmlInput: { min: 0, max: 100 } }}
              />
            </Stack>
            <TextField
              label="Judul Program Pelatihan"
              value={progTitle}
              onChange={(e) => setProgTitle(e.target.value)}
              required
              fullWidth
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                label="Bidang / Kategori (Configurable)"
                value={progCategory}
                onChange={(e) => setProgCategory(e.target.value)}
                placeholder="Mis. Bahasa Inggris, Python, Akuntansi"
                fullWidth
              />
              <TextField
                label="Level / Angkatan"
                value={progLevel}
                onChange={(e) => setProgLevel(e.target.value)}
                placeholder="Mis. Pemula, Menengah, Batch 1"
                fullWidth
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                select
                label="Status Program"
                value={progStatus}
                onChange={(e) => setProgStatus(e.target.value as TrainingProgramStatus)}
                fullWidth
              >
                {TRAINING_PROGRAM_STATUS_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Cabang (Opsional)"
                value={progBranchId}
                onChange={(e) => setProgBranchId(e.target.value ? Number(e.target.value) : '')}
                fullWidth
              >
                <MenuItem value="">Semua / Pusat</MenuItem>
                {(branchesQuery.data?.results ?? []).map((br) => (
                  <MenuItem key={br.id} value={br.id}>
                    {br.code} — {br.name}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                select
                label="Exam Pre-Test (Opsional)"
                value={progPreExamId}
                onChange={(e) => setProgPreExamId(e.target.value ? Number(e.target.value) : '')}
                fullWidth
              >
                <MenuItem value="">-- Tanpa Pre-Test --</MenuItem>
                {(examsQuery.data?.results ?? []).map((ex) => (
                  <MenuItem key={ex.id} value={ex.id}>
                    #{ex.id} {ex.title}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Exam Post-Test (Opsional)"
                value={progPostExamId}
                onChange={(e) => setProgPostExamId(e.target.value ? Number(e.target.value) : '')}
                fullWidth
              >
                <MenuItem value="">-- Tanpa Post-Test --</MenuItem>
                {(examsQuery.data?.results ?? []).map((ex) => (
                  <MenuItem key={ex.id} value={ex.id}>
                    #{ex.id} {ex.title}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <TextField
              label="Deskripsi Program"
              value={progDesc}
              onChange={(e) => setProgDesc(e.target.value)}
              multiline
              rows={3}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setProgDialogOpen(false)} color="inherit">
            Batal
          </Button>
          <Button variant="contained" onClick={handleSaveProgram} disabled={savingProg}>
            {savingProg ? 'Menyimpan...' : 'Simpan Program'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Tambah Modul */}
      <Dialog open={modDialogOpen} onClose={() => setModDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 800 }}>Tambah Modul Pelatihan</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            <Stack direction="row" spacing={1.5}>
              <TextField
                label="Urutan"
                type="number"
                value={modOrder}
                onChange={(e) => setModOrder(e.target.value)}
                sx={{ width: 110 }}
                slotProps={{ htmlInput: { min: 1 } }}
              />
              <TextField
                label="Judul Modul"
                value={modTitle}
                onChange={(e) => setModTitle(e.target.value)}
                required
                fullWidth
              />
            </Stack>
            <TextField
              select
              label="Jenis Modul"
              value={modType}
              onChange={(e) => setModType(e.target.value as TrainingModuleType)}
              fullWidth
            >
              {TRAINING_MODULE_TYPE_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Exam CBT Modul (Opsional)"
              value={modExamId}
              onChange={(e) => setModExamId(e.target.value ? Number(e.target.value) : '')}
              fullWidth
            >
              <MenuItem value="">-- Tanpa Exam CBT --</MenuItem>
              {(examsQuery.data?.results ?? []).map((ex) => (
                <MenuItem key={ex.id} value={ex.id}>
                  #{ex.id} {ex.title}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Ambang Ketuntasan Modul (%) — Opsional"
              type="number"
              value={modMinPct}
              onChange={(e) => setModMinPct(e.target.value)}
              slotProps={{ htmlInput: { min: 0, max: 100 } }}
              fullWidth
            />
            <TextField
              label="Deskripsi Modul"
              value={modDesc}
              onChange={(e) => setModDesc(e.target.value)}
              multiline
              rows={2}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setModDialogOpen(false)} color="inherit">
            Batal
          </Button>
          <Button variant="contained" onClick={handleSaveModule} disabled={savingMod}>
            {savingMod ? 'Menyimpan...' : 'Simpan Modul'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Update Enrollment */}
      <Dialog
        open={Boolean(editingEnr)}
        onClose={() => setEditingEnr(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          Update Peserta &bull; {editingEnr?.full_name}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            <TextField
              select
              label="Status Pelatihan"
              value={enrStatusVal}
              onChange={(e) => setEnrStatusVal(e.target.value as TrainingEnrollmentStatus)}
              fullWidth
            >
              {TRAINING_ENROLLMENT_STATUS_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Level Peserta"
              value={enrLevelVal}
              onChange={(e) => setEnrLevelVal(e.target.value)}
              fullWidth
            />
            <TextField
              label="Catatan Trainer"
              value={enrNotesVal}
              onChange={(e) => setEnrNotesVal(e.target.value)}
              multiline
              rows={2}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setEditingEnr(null)} color="inherit">
            Batal
          </Button>
          <Button variant="contained" onClick={handleUpdateEnrollment} disabled={savingEnr}>
            {savingEnr ? 'Menyimpan...' : 'Simpan Perubahan'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Enroll Participants */}
      {selectedProgram && (
        <EnrollParticipantsDialog
          open={enrollDialogOpen}
          orgId={org.id}
          programId={selectedProgram.id}
          programCode={selectedProgram.code}
          classGroups={classesQuery.data?.results ?? []}
          members={membersQuery.data?.results ?? []}
          onClose={() => setEnrollDialogOpen(false)}
          onEnrolled={(created, skipped) => {
            setFeedback(
              `${created} peserta berhasil didaftarkan (${skipped} sudah terdaftar sebelumnya).`,
            );
            void queryClient.invalidateQueries({
              queryKey: ['training', org.id, 'program', selectedProgram.id, 'enrollments'],
            });
            void queryClient.invalidateQueries({ queryKey: ['training', org.id, 'programs'] });
          }}
        />
      )}
    </Stack>
  );
}
