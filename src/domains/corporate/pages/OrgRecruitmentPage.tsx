import { useEffect, useMemo, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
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
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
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
import { listOrgBranches, listOrgExams } from '@/domains/organization/api/organizationApi';
import { useOrganizationDetail } from '@/domains/organization/hooks/useOrganizations';
import { useOrgContextStore } from '@/domains/organization/stores/orgContextStore';
import {
  hasOrgRole,
  ORG_HR_ROLES,
  type OrganizationRecord,
} from '@/domains/organization/types/organization.types';

import {
  createJobRequisition,
  createRecruitmentStage,
  createRequisitionCandidate,
  deleteRecruitmentStage,
  listJobRequisitions,
  listRecruitmentStages,
  listRequisitionCandidates,
  listRequisitionInvitations,
  resendAssessmentInvitation,
  revokeAssessmentInvitation,
  updateJobRequisition,
  updateRequisitionCandidate,
} from '../api/corporateApi';
import CandidateBulkImportDialog from '../components/CandidateBulkImportDialog';
import CreateInvitationDialog from '../components/CreateInvitationDialog';
import RequisitionHRReportTab from '../components/RequisitionHRReportTab';
import {
  buildPublicInvitationUrl,
  CANDIDATE_STATUS_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  getCandidateStatusColor,
  getInvitationStatusColor,
  REQUISITION_STATUS_OPTIONS,
  STAGE_TYPE_OPTIONS,
  type CandidateApplicationRecord,
  type CandidateStatus,
  type EmploymentType,
  type JobRequisitionRecord,
  type RecruitmentStageType,
  type RequisitionStatus,
} from '../types/corporate.types';

export default function OrgRecruitmentPage() {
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
    return <LoadingState message="Memuat Portal Rekrutmen Corporate..." />;
  }

  if (orgQuery.isError || !orgQuery.data) {
    return (
      <ErrorState
        message={getApiErrorMessage(orgQuery.error, 'Organisasi tidak ditemukan atau akses ditolak.')}
      />
    );
  }

  return <OrgRecruitmentWorkspace org={orgQuery.data} />;
}

function OrgRecruitmentWorkspace({ org }: { org: OrganizationRecord }) {
  const user = useAuthStore((state) => state.user);
  const isPlatformAdmin = userHasAnyRole(user, ADMIN_ROLES);
  const canManageHR = hasOrgRole(org.my_role, ORG_HR_ROLES, isPlatformAdmin);
  const queryClient = useQueryClient();

  const [reqPage, setReqPage] = useState(1);
  const [reqPageSize, setReqPageSize] = useState(10);
  const [reqStatusFilter, setReqStatusFilter] = useState<RequisitionStatus | ''>('');
  const [reqSearch, setReqSearch] = useState('');
  const debouncedReqSearch = useDebouncedValue(reqSearch, 300);

  const [selectedReqId, setSelectedReqId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Requisition create/edit dialog
  const [reqDialogOpen, setReqDialogOpen] = useState(false);
  const [editingReq, setEditingReq] = useState<JobRequisitionRecord | null>(null);
  const [reqCode, setReqCode] = useState('');
  const [reqTitle, setReqTitle] = useState('');
  const [reqDepartment, setReqDepartment] = useState('');
  const [reqBranchId, setReqBranchId] = useState<number | ''>('');
  const [reqEmpType, setReqEmpType] = useState<EmploymentType>('FULL_TIME');
  const [reqStatus, setReqStatus] = useState<RequisitionStatus>('OPEN');
  const [reqHeadcount, setReqHeadcount] = useState('1');
  const [reqDesc, setReqDesc] = useState('');
  const [savingReq, setSavingReq] = useState(false);

  // Stage dialog
  const [stageDialogOpen, setStageDialogOpen] = useState(false);
  const [stageOrder, setStageOrder] = useState('1');
  const [stageName, setStageName] = useState('');
  const [stageType, setStageType] = useState<RecruitmentStageType>('CBT_EXAM');
  const [stageExamId, setStageExamId] = useState<number | ''>('');
  const [stageMinPct, setStageMinPct] = useState('70');
  const [stageInstructions, setStageInstructions] = useState('');
  const [savingStage, setSavingStage] = useState(false);

  // Candidate filters & dialogs
  const [candPage, setCandPage] = useState(1);
  const [candPageSize, setCandPageSize] = useState(15);
  const [candStatusFilter, setCandStatusFilter] = useState<CandidateStatus | ''>('');
  const [candSearch, setCandSearch] = useState('');
  const debouncedCandSearch = useDebouncedValue(candSearch, 300);
  const [selectedCandIds, setSelectedCandIds] = useState<number[]>([]);

  const [candDialogOpen, setCandDialogOpen] = useState(false);
  const [editingCand, setEditingCand] = useState<CandidateApplicationRecord | null>(null);
  const [candName, setCandName] = useState('');
  const [candEmail, setCandEmail] = useState('');
  const [candPhone, setCandPhone] = useState('');
  const [candCode, setCandCode] = useState('');
  const [candSource, setCandSource] = useState('');
  const [candStatusVal, setCandStatusVal] = useState<CandidateStatus>('APPLIED');
  const [candStageId, setCandStageId] = useState<number | ''>('');
  const [candNotes, setCandNotes] = useState('');
  const [savingCand, setSavingCand] = useState(false);

  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);

  // Invitations pagination
  const [invPage, setInvPage] = useState(1);
  const [invPageSize, setInvPageSize] = useState(15);

  const branchesQuery = useQuery({
    queryKey: ['organizations', org.id, 'branches'],
    queryFn: () => listOrgBranches(org.id),
    enabled: canManageHR,
  });

  const examsQuery = useQuery({
    queryKey: ['organizations', org.id, 'exams', { page_size: 100 }],
    queryFn: () => listOrgExams(org.id, { page_size: 100 }),
    enabled: canManageHR,
  });

  const requisitionsQuery = useQuery({
    queryKey: [
      'corporate',
      org.id,
      'requisitions',
      { page: reqPage, page_size: reqPageSize, status: reqStatusFilter, search: debouncedReqSearch },
    ],
    queryFn: () =>
      listJobRequisitions(org.id, {
        page: reqPage,
        page_size: reqPageSize,
        status: reqStatusFilter || undefined,
        search: debouncedReqSearch || undefined,
      }),
    placeholderData: keepPreviousData,
    enabled: canManageHR,
  });

  const requisitions = useMemo(
    () => requisitionsQuery.data?.results ?? [],
    [requisitionsQuery.data],
  );

  const selectedRequisition = useMemo(() => {
    if (selectedReqId) {
      const found = requisitions.find((r) => r.id === selectedReqId);
      if (found) return found;
    }
    return requisitions[0] ?? null;
  }, [requisitions, selectedReqId]);

  const activeReqId = selectedRequisition?.id ?? null;

  const stagesQuery = useQuery({
    queryKey: ['corporate', org.id, 'req', activeReqId, 'stages'],
    queryFn: () => listRecruitmentStages(org.id, activeReqId as number),
    enabled: canManageHR && activeReqId !== null,
  });

  const candidatesQuery = useQuery({
    queryKey: [
      'corporate',
      org.id,
      'req',
      activeReqId,
      'candidates',
      {
        page: candPage,
        page_size: candPageSize,
        status: candStatusFilter,
        search: debouncedCandSearch,
      },
    ],
    queryFn: () =>
      listRequisitionCandidates(org.id, activeReqId as number, {
        page: candPage,
        page_size: candPageSize,
        status: candStatusFilter || undefined,
        search: debouncedCandSearch || undefined,
      }),
    placeholderData: keepPreviousData,
    enabled: canManageHR && activeReqId !== null,
  });

  const invitationsQuery = useQuery({
    queryKey: [
      'corporate',
      org.id,
      'req',
      activeReqId,
      'invitations',
      { page: invPage, page_size: invPageSize },
    ],
    queryFn: () =>
      listRequisitionInvitations(org.id, activeReqId as number, {
        page: invPage,
        page_size: invPageSize,
      }),
    placeholderData: keepPreviousData,
    enabled: canManageHR && activeReqId !== null,
  });

  if (!canManageHR) {
    return (
      <Alert severity="warning" sx={{ borderRadius: 3 }}>
        Portal Rekrutmen &amp; HR hanya dapat diakses oleh role <strong>HR / Recruiter</strong>,{' '}
        <strong>Pimpinan</strong>, atau <strong>Admin Institusi</strong>.
      </Alert>
    );
  }

  const openCreateReqDialog = () => {
    setEditingReq(null);
    setReqCode('');
    setReqTitle('');
    setReqDepartment('');
    setReqBranchId('');
    setReqEmpType('FULL_TIME');
    setReqStatus('OPEN');
    setReqHeadcount('1');
    setReqDesc('');
    setReqDialogOpen(true);
  };

  const openEditReqDialog = (req: JobRequisitionRecord) => {
    setEditingReq(req);
    setReqCode(req.code);
    setReqTitle(req.title);
    setReqDepartment(req.department);
    setReqBranchId(req.branch ?? '');
    setReqEmpType(req.employment_type);
    setReqStatus(req.status);
    setReqHeadcount(String(req.target_headcount));
    setReqDesc(req.description);
    setReqDialogOpen(true);
  };

  const handleSaveRequisition = async () => {
    if (!reqCode.trim() || !reqTitle.trim()) {
      setErrorMsg('Kode dan judul lowongan wajib diisi.');
      return;
    }
    setSavingReq(true);
    setErrorMsg('');
    try {
      const payload = {
        code: reqCode.trim(),
        title: reqTitle.trim(),
        department: reqDepartment.trim(),
        branch: reqBranchId ? Number(reqBranchId) : null,
        employment_type: reqEmpType,
        status: reqStatus,
        target_headcount: Math.max(1, Number(reqHeadcount) || 1),
        description: reqDesc.trim(),
      };
      if (editingReq) {
        await updateJobRequisition(org.id, editingReq.id, payload);
        setFeedback(`Lowongan ${payload.code} berhasil diperbarui.`);
      } else {
        const created = await createJobRequisition(org.id, payload);
        setSelectedReqId(created.id);
        setFeedback(`Lowongan ${created.code} berhasil dibuat.`);
      }
      setReqDialogOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['corporate', org.id, 'requisitions'] });
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Gagal menyimpan lowongan.') ?? 'Gagal menyimpan lowongan.');
    } finally {
      setSavingReq(false);
    }
  };

  const handleSaveStage = async () => {
    if (!activeReqId || !stageName.trim()) {
      setErrorMsg('Nama tahapan wajib diisi.');
      return;
    }
    setSavingStage(true);
    setErrorMsg('');
    try {
      await createRecruitmentStage(org.id, activeReqId, {
        stage_order: Math.max(1, Number(stageOrder) || 1),
        name: stageName.trim(),
        stage_type: stageType,
        exam: stageExamId ? Number(stageExamId) : null,
        min_passing_percentage: stageMinPct.trim() ? Number(stageMinPct) : null,
        instructions: stageInstructions.trim(),
        is_required: true,
      });
      setStageDialogOpen(false);
      setStageName('');
      setStageInstructions('');
      setFeedback('Tahapan seleksi berhasil ditambahkan.');
      void queryClient.invalidateQueries({
        queryKey: ['corporate', org.id, 'req', activeReqId, 'stages'],
      });
      void queryClient.invalidateQueries({ queryKey: ['corporate', org.id, 'requisitions'] });
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Gagal menambahkan tahapan seleksi.') ??
          'Gagal menambahkan tahapan seleksi.',
      );
    } finally {
      setSavingStage(false);
    }
  };

  const handleDeleteStage = async (stageId: number) => {
    if (!activeReqId) return;
    setErrorMsg('');
    try {
      await deleteRecruitmentStage(org.id, activeReqId, stageId);
      setFeedback('Tahapan seleksi dihapus.');
      void queryClient.invalidateQueries({
        queryKey: ['corporate', org.id, 'req', activeReqId, 'stages'],
      });
      void queryClient.invalidateQueries({ queryKey: ['corporate', org.id, 'requisitions'] });
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Gagal menghapus tahapan seleksi.') ??
          'Gagal menghapus tahapan seleksi.',
      );
    }
  };

  const openCreateCandDialog = () => {
    setEditingCand(null);
    setCandName('');
    setCandEmail('');
    setCandPhone('');
    setCandCode('');
    setCandSource('');
    setCandStatusVal('APPLIED');
    setCandStageId(stagesQuery.data?.[0]?.id ?? '');
    setCandNotes('');
    setCandDialogOpen(true);
  };

  const openEditCandDialog = (cand: CandidateApplicationRecord) => {
    setEditingCand(cand);
    setCandName(cand.full_name);
    setCandEmail(cand.email);
    setCandPhone(cand.phone_number);
    setCandCode(cand.candidate_code);
    setCandSource(cand.source);
    setCandStatusVal(cand.status);
    setCandStageId(cand.current_stage ?? '');
    setCandNotes(cand.hr_notes);
    setCandDialogOpen(true);
  };

  const handleSaveCandidate = async () => {
    if (!activeReqId || !candName.trim() || !candEmail.trim()) {
      setErrorMsg('Nama lengkap dan email kandidat wajib diisi.');
      return;
    }
    setSavingCand(true);
    setErrorMsg('');
    try {
      const payload = {
        full_name: candName.trim(),
        email: candEmail.trim(),
        phone_number: candPhone.trim(),
        candidate_code: candCode.trim(),
        source: candSource.trim(),
        status: candStatusVal,
        current_stage: candStageId ? Number(candStageId) : null,
        hr_notes: candNotes.trim(),
      };
      if (editingCand) {
        await updateRequisitionCandidate(org.id, activeReqId, editingCand.id, payload);
        setFeedback(`Data kandidat ${payload.full_name} diperbarui.`);
      } else {
        await createRequisitionCandidate(org.id, activeReqId, payload);
        setFeedback(`Kandidat ${payload.full_name} ditambahkan.`);
      }
      setCandDialogOpen(false);
      void queryClient.invalidateQueries({
        queryKey: ['corporate', org.id, 'req', activeReqId, 'candidates'],
      });
      void queryClient.invalidateQueries({ queryKey: ['corporate', org.id, 'requisitions'] });
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Gagal menyimpan data kandidat.') ?? 'Gagal menyimpan data kandidat.',
      );
    } finally {
      setSavingCand(false);
    }
  };

  const handleCopyInviteLink = async (token: string) => {
    const url = buildPublicInvitationUrl(token);
    try {
      await navigator.clipboard.writeText(url);
      setFeedback(`Tautan undangan disalin: ${url}`);
    } catch {
      setFeedback(`Tautan undangan: ${url}`);
    }
  };

  const handleResendInvitation = async (invId: number) => {
    if (!activeReqId) return;
    setErrorMsg('');
    try {
      await resendAssessmentInvitation(org.id, invId, { expires_in_hours: 72, send_email: false });
      setFeedback('Masa berlaku undangan diperpanjang 72 jam.');
      void queryClient.invalidateQueries({
        queryKey: ['corporate', org.id, 'req', activeReqId, 'invitations'],
      });
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Gagal memperpanjang undangan.') ?? 'Gagal memperpanjang undangan.',
      );
    }
  };

  const handleRevokeInvitation = async (invId: number) => {
    if (!activeReqId) return;
    setErrorMsg('');
    try {
      await revokeAssessmentInvitation(org.id, invId, 'Dibatalkan oleh HR');
      setFeedback('Undangan berhasil dibatalkan.');
      void queryClient.invalidateQueries({
        queryKey: ['corporate', org.id, 'req', activeReqId, 'invitations'],
      });
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Gagal membatalkan undangan.') ?? 'Gagal membatalkan undangan.',
      );
    }
  };

  const candidateRows = candidatesQuery.data?.results ?? [];
  const selectedCandidateRecords = candidateRows.filter((c) => selectedCandIds.includes(c.id));

  const toggleCandidateSelect = (id: number) => {
    setSelectedCandIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleAllCandidates = () => {
    if (selectedCandIds.length === candidateRows.length && candidateRows.length > 0) {
      setSelectedCandIds([]);
    } else {
      setSelectedCandIds(candidateRows.map((c) => c.id));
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
          title={`Rekrutmen & HR • ${org.name}`}
          description="Kelola lowongan/jabatan, tahapan seleksi CBT & Non-CBT, kandidat, tautan undangan privat, competency framework, dan laporan HR."
        />
        <Button
          variant="contained"
          startIcon={<AddOutlinedIcon />}
          onClick={openCreateReqDialog}
          sx={{ flexShrink: 0 }}
        >
          Buat Lowongan Baru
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

      {/* Daftar Lowongan */}
      <Card variant="outlined" sx={{ borderRadius: 3 }}>
        <CardContent>
          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                size="small"
                label="Cari kode / judul / departemen"
                value={reqSearch}
                onChange={(e) => {
                  setReqSearch(e.target.value);
                  setReqPage(1);
                }}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                size="small"
                label="Status Lowongan"
                value={reqStatusFilter}
                onChange={(e) => {
                  setReqStatusFilter(e.target.value as RequisitionStatus | '');
                  setReqPage(1);
                }}
                fullWidth
              >
                <MenuItem value="">Semua Status</MenuItem>
                {REQUISITION_STATUS_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>

          {requisitionsQuery.isLoading ? (
            <LoadingState message="Memuat daftar lowongan..." />
          ) : requisitionsQuery.isError ? (
            <ErrorState message={getApiErrorMessage(requisitionsQuery.error)} />
          ) : requisitions.length === 0 ? (
            <Alert severity="info">
              Belum ada lowongan/jabatan di organisasi ini. Klik{' '}
              <strong>Buat Lowongan Baru</strong> untuk memulai.
            </Alert>
          ) : (
            <>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Lowongan / Jabatan</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Tipe</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Tahap</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Kandidat</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Kompetensi</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>
                        Aksi
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {requisitions.map((req) => {
                      const isSelected = selectedRequisition?.id === req.id;
                      return (
                        <TableRow
                          key={req.id}
                          hover
                          selected={isSelected}
                          onClick={() => {
                            setSelectedReqId(req.id);
                            setSelectedCandIds([]);
                            setCandPage(1);
                            setInvPage(1);
                          }}
                          sx={{ cursor: 'pointer' }}
                        >
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                              {req.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {req.code}
                              {req.department ? ` • ${req.department}` : ''}
                              {req.branch_name ? ` • ${req.branch_name}` : ''}
                            </Typography>
                          </TableCell>
                          <TableCell>{req.employment_type_label}</TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={req.status_label}
                              color={req.status === 'OPEN' ? 'success' : 'default'}
                            />
                          </TableCell>
                          <TableCell>{req.stage_count}</TableCell>
                          <TableCell>{req.candidate_count}</TableCell>
                          <TableCell>{req.competency_target_count}</TableCell>
                          <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                            <Tooltip title="Edit lowongan">
                              <IconButton size="small" onClick={() => openEditReqDialog(req)}>
                                <EditOutlinedIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
              <ServerTablePagination
                count={requisitionsQuery.data?.count ?? 0}
                page={reqPage}
                pageSize={reqPageSize}
                onPageChange={setReqPage}
                onPageSizeChange={(size) => {
                  setReqPageSize(size);
                  setReqPage(1);
                }}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Workspace Detail Lowongan Terpilih */}
      {selectedRequisition && (
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              sx={{
                mb: 1.5,
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', sm: 'center' },
              }}
            >
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  {selectedRequisition.title}{' '}
                  <Chip size="small" label={selectedRequisition.code} sx={{ ml: 0.75 }} />
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedRequisition.department || 'Lintas Departemen'} &bull; Target:{' '}
                  {selectedRequisition.target_headcount} posisi &bull;{' '}
                  {selectedRequisition.employment_type_label}
                </Typography>
              </Box>
            </Stack>

            <Tabs
              value={activeTab}
              onChange={(_e, next) => setActiveTab(next)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{ borderBottom: '1px solid #e2e8f0', mb: 2.5 }}
            >
              <Tab label={`Tahapan Seleksi (${stagesQuery.data?.length ?? 0})`} />
              <Tab label={`Kandidat (${candidatesQuery.data?.count ?? 0})`} />
              <Tab label={`Undangan Privat (${invitationsQuery.data?.count ?? 0})`} />
              <Tab label="Kompetensi & Laporan HR" />
            </Tabs>

            {/* Tab 0: Stages */}
            {activeTab === 0 && (
              <Stack spacing={2}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<AddOutlinedIcon />}
                    onClick={() => {
                      setStageOrder(String((stagesQuery.data?.length ?? 0) + 1));
                      setStageName('');
                      setStageType('CBT_EXAM');
                      setStageExamId('');
                      setStageMinPct('70');
                      setStageInstructions('');
                      setStageDialogOpen(true);
                    }}
                  >
                    Tambah Tahapan
                  </Button>
                </Box>

                {stagesQuery.isLoading ? (
                  <LoadingState message="Memuat tahapan seleksi..." />
                ) : stagesQuery.isError ? (
                  <Alert severity="error">Gagal memuat daftar tahapan seleksi.</Alert>
                ) : (stagesQuery.data?.length ?? 0) === 0 ? (
                  <Alert severity="info">
                    Belum ada tahapan seleksi. Tambahkan tahap CBT maupun Non-CBT (Wawancara /
                    Praktik).
                  </Alert>
                ) : (
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 700, width: 70 }}>Urutan</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Nama Tahapan</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Jenis</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Paket Ujian (CBT)</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Ambang (%)</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>
                            Aksi
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {(stagesQuery.data ?? []).map((st) => (
                          <TableRow key={st.id}>
                            <TableCell sx={{ fontWeight: 700 }}>#{st.stage_order}</TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                {st.name}
                              </Typography>
                              {st.instructions && (
                                <Typography variant="caption" color="text.secondary">
                                  {st.instructions}
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell>
                              <Chip size="small" label={st.stage_type_label} variant="outlined" />
                            </TableCell>
                            <TableCell>{st.exam_title ?? '-'}</TableCell>
                            <TableCell>
                              {st.min_passing_percentage ? `${st.min_passing_percentage}%` : '-'}
                            </TableCell>
                            <TableCell align="right">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDeleteStage(st.id)}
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

            {/* Tab 1: Candidates */}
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
                      label="Cari nama / email / kode"
                      value={candSearch}
                      onChange={(e) => {
                        setCandSearch(e.target.value);
                        setCandPage(1);
                      }}
                    />
                    <TextField
                      select
                      size="small"
                      label="Status"
                      value={candStatusFilter}
                      onChange={(e) => {
                        setCandStatusFilter(e.target.value as CandidateStatus | '');
                        setCandPage(1);
                      }}
                      sx={{ minWidth: 180 }}
                    >
                      <MenuItem value="">Semua Status</MenuItem>
                      {CANDIDATE_STATUS_OPTIONS.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Stack>

                  <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<UploadFileOutlinedIcon />}
                      onClick={() => setImportDialogOpen(true)}
                    >
                      Import CSV
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<MailOutlineOutlinedIcon />}
                      disabled={selectedCandidateRecords.length === 0}
                      onClick={() => setInviteDialogOpen(true)}
                    >
                      Undang Tes ({selectedCandidateRecords.length})
                    </Button>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<AddOutlinedIcon />}
                      onClick={openCreateCandDialog}
                    >
                      Tambah Kandidat
                    </Button>
                  </Stack>
                </Stack>

                {candidatesQuery.isLoading ? (
                  <LoadingState message="Memuat daftar kandidat..." />
                ) : candidatesQuery.isError ? (
                  <Alert severity="error">Gagal memuat daftar kandidat lowongan ini.</Alert>
                ) : candidateRows.length === 0 ? (
                  <Alert severity="info">
                    Belum ada kandidat pada lowongan ini. Tambah manual atau gunakan{' '}
                    <strong>Import CSV</strong>.
                  </Alert>
                ) : (
                  <>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell padding="checkbox">
                              <Checkbox
                                slotProps={{ input: { 'aria-label': 'Pilih semua kandidat' } }}
                                checked={
                                  candidateRows.length > 0 &&
                                  selectedCandIds.length === candidateRows.length
                                }
                                indeterminate={
                                  selectedCandIds.length > 0 &&
                                  selectedCandIds.length < candidateRows.length
                                }
                                onChange={toggleAllCandidates}
                              />
                            </TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Kandidat</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Sumber</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Tahap Saat Ini</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700 }}>
                              Aksi
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {candidateRows.map((cand) => (
                            <TableRow key={cand.id} hover>
                              <TableCell padding="checkbox">
                                <Checkbox
                                  slotProps={{
                                    input: { 'aria-label': `Pilih kandidat ${cand.full_name}` },
                                  }}
                                  checked={selectedCandIds.includes(cand.id)}
                                  onChange={() => toggleCandidateSelect(cand.id)}
                                />
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                  {cand.full_name}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {cand.email}
                                  {cand.candidate_code ? ` • ${cand.candidate_code}` : ''}
                                </Typography>
                              </TableCell>
                              <TableCell>{cand.source || '-'}</TableCell>
                              <TableCell>{cand.current_stage_name || '-'}</TableCell>
                              <TableCell>
                                <Chip
                                  size="small"
                                  label={cand.status_label}
                                  color={getCandidateStatusColor(cand.status)}
                                />
                              </TableCell>
                              <TableCell align="right">
                                <Tooltip title="Ubah status / catatan HR">
                                  <IconButton size="small" onClick={() => openEditCandDialog(cand)}>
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
                      count={candidatesQuery.data?.count ?? 0}
                      page={candPage}
                      pageSize={candPageSize}
                      onPageChange={setCandPage}
                      onPageSizeChange={(size) => {
                        setCandPageSize(size);
                        setCandPage(1);
                      }}
                    />
                  </>
                )}
              </Stack>
            )}

            {/* Tab 2: Invitations */}
            {activeTab === 2 && (
              <Stack spacing={2}>
                {invitationsQuery.isLoading ? (
                  <LoadingState message="Memuat daftar undangan privat..." />
                ) : invitationsQuery.isError ? (
                  <Alert severity="error">Gagal memuat daftar undangan privat.</Alert>
                ) : (invitationsQuery.data?.results.length ?? 0) === 0 ? (
                  <Alert severity="info">
                    Belum ada undangan privat. Pilih kandidat di tab <strong>Kandidat</strong> lalu
                    klik <strong>Undang Tes</strong>.
                  </Alert>
                ) : (
                  <>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 700 }}>Kandidat</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Tahapan &amp; Exam</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Kedaluwarsa</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700 }}>
                              Aksi
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {(invitationsQuery.data?.results ?? []).map((inv) => (
                            <TableRow key={inv.id} hover>
                              <TableCell>
                                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                  {inv.candidate_name}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {inv.candidate_email}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2">{inv.stage_name}</Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {inv.exam_title}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  size="small"
                                  label={inv.status_label}
                                  color={getInvitationStatusColor(inv.status)}
                                />
                              </TableCell>
                              <TableCell>
                                {new Date(inv.expires_at).toLocaleString('id-ID')}
                              </TableCell>
                              <TableCell align="right">
                                <Tooltip title="Salin tautan undangan (/invite/:token)">
                                  <IconButton
                                    size="small"
                                    onClick={() => handleCopyInviteLink(inv.token)}
                                  >
                                    <ContentCopyOutlinedIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                {inv.status !== 'COMPLETED' && inv.status !== 'REVOKED' && (
                                  <>
                                    <Tooltip title="Perpanjang 72 jam">
                                      <IconButton
                                        size="small"
                                        color="primary"
                                        onClick={() => handleResendInvitation(inv.id)}
                                      >
                                        <RefreshOutlinedIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Batalkan undangan (Revoke)">
                                      <IconButton
                                        size="small"
                                        color="error"
                                        onClick={() => handleRevokeInvitation(inv.id)}
                                      >
                                        <BlockOutlinedIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                  </>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                    <ServerTablePagination
                      count={invitationsQuery.data?.count ?? 0}
                      page={invPage}
                      pageSize={invPageSize}
                      onPageChange={setInvPage}
                      onPageSizeChange={(size) => {
                        setInvPageSize(size);
                        setInvPage(1);
                      }}
                    />
                  </>
                )}
              </Stack>
            )}

            {/* Tab 3: Competency Framework & HR Report */}
            {activeTab === 3 && (
              <RequisitionHRReportTab orgId={org.id} requisition={selectedRequisition} />
            )}
          </CardContent>
        </Card>
      )}

      {/* Dialog Buat/Edit Lowongan */}
      <Dialog open={reqDialogOpen} onClose={() => setReqDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editingReq ? `Edit Lowongan • ${editingReq.code}` : 'Buat Lowongan / Jabatan Baru'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                label="Kode Lowongan"
                value={reqCode}
                onChange={(e) => setReqCode(e.target.value)}
                required
                fullWidth
                placeholder="Mis. OP-PROD-2026"
              />
              <TextField
                label="Target Headcount"
                type="number"
                value={reqHeadcount}
                onChange={(e) => setReqHeadcount(e.target.value)}
                sx={{ width: { sm: 160 } }}
                slotProps={{ htmlInput: { min: 1 } }}
              />
            </Stack>
            <TextField
              label="Judul Posisi / Jabatan"
              value={reqTitle}
              onChange={(e) => setReqTitle(e.target.value)}
              required
              fullWidth
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                label="Departemen / Divisi"
                value={reqDepartment}
                onChange={(e) => setReqDepartment(e.target.value)}
                fullWidth
              />
              <TextField
                select
                label="Cabang (Opsional)"
                value={reqBranchId}
                onChange={(e) => setReqBranchId(e.target.value ? Number(e.target.value) : '')}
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
                label="Tipe Kontrak / Rekrutmen"
                value={reqEmpType}
                onChange={(e) => setReqEmpType(e.target.value as EmploymentType)}
                fullWidth
              >
                {EMPLOYMENT_TYPE_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Status Lowongan"
                value={reqStatus}
                onChange={(e) => setReqStatus(e.target.value as RequisitionStatus)}
                fullWidth
              >
                {REQUISITION_STATUS_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <TextField
              label="Deskripsi Posisi"
              value={reqDesc}
              onChange={(e) => setReqDesc(e.target.value)}
              multiline
              rows={3}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setReqDialogOpen(false)} color="inherit">
            Batal
          </Button>
          <Button variant="contained" onClick={handleSaveRequisition} disabled={savingReq}>
            {savingReq ? 'Menyimpan...' : 'Simpan Lowongan'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Tambah Tahapan */}
      <Dialog
        open={stageDialogOpen}
        onClose={() => setStageDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Tambah Tahapan Seleksi</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            <Stack direction="row" spacing={1.5}>
              <TextField
                label="Urutan"
                type="number"
                value={stageOrder}
                onChange={(e) => setStageOrder(e.target.value)}
                sx={{ width: 110 }}
                slotProps={{ htmlInput: { min: 1 } }}
              />
              <TextField
                label="Nama Tahapan"
                value={stageName}
                onChange={(e) => setStageName(e.target.value)}
                required
                fullWidth
                placeholder="Mis. Tes Numerik & Logika"
              />
            </Stack>
            <TextField
              select
              label="Jenis Tahapan"
              value={stageType}
              onChange={(e) => setStageType(e.target.value as RecruitmentStageType)}
              fullWidth
            >
              {STAGE_TYPE_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Paket Ujian CBT (Opsional untuk Non-CBT)"
              value={stageExamId}
              onChange={(e) => setStageExamId(e.target.value ? Number(e.target.value) : '')}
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
              label="Ambang Batas Tahapan (%) — Opsional"
              type="number"
              value={stageMinPct}
              onChange={(e) => setStageMinPct(e.target.value)}
              slotProps={{ htmlInput: { min: 0, max: 100 } }}
              fullWidth
            />
            <TextField
              label="Instruksi untuk Kandidat"
              value={stageInstructions}
              onChange={(e) => setStageInstructions(e.target.value)}
              multiline
              rows={2}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setStageDialogOpen(false)} color="inherit">
            Batal
          </Button>
          <Button variant="contained" onClick={handleSaveStage} disabled={savingStage}>
            {savingStage ? 'Menyimpan...' : 'Simpan Tahapan'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Tambah/Edit Kandidat */}
      <Dialog
        open={candDialogOpen}
        onClose={() => setCandDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editingCand ? `Update Kandidat • ${editingCand.full_name}` : 'Tambah Kandidat Manual'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            <TextField
              label="Nama Lengkap"
              value={candName}
              onChange={(e) => setCandName(e.target.value)}
              required
              fullWidth
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                label="Email"
                type="email"
                value={candEmail}
                onChange={(e) => setCandEmail(e.target.value)}
                required
                fullWidth
              />
              <TextField
                label="Nomor Telepon"
                value={candPhone}
                onChange={(e) => setCandPhone(e.target.value)}
                fullWidth
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                label="Kode Kandidat"
                value={candCode}
                onChange={(e) => setCandCode(e.target.value)}
                fullWidth
              />
              <TextField
                label="Sumber Kandidat"
                value={candSource}
                onChange={(e) => setCandSource(e.target.value)}
                fullWidth
                placeholder="Job Portal, Referral, dll."
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                select
                label="Status Pipeline"
                value={candStatusVal}
                onChange={(e) => setCandStatusVal(e.target.value as CandidateStatus)}
                fullWidth
              >
                {CANDIDATE_STATUS_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Tahapan Saat Ini"
                value={candStageId}
                onChange={(e) => setCandStageId(e.target.value ? Number(e.target.value) : '')}
                fullWidth
              >
                <MenuItem value="">-- Belum Ditetapkan --</MenuItem>
                {(stagesQuery.data ?? []).map((st) => (
                  <MenuItem key={st.id} value={st.id}>
                    Tahap {st.stage_order}: {st.name}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <TextField
              label="Catatan HR"
              value={candNotes}
              onChange={(e) => setCandNotes(e.target.value)}
              multiline
              rows={2}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setCandDialogOpen(false)} color="inherit">
            Batal
          </Button>
          <Button variant="contained" onClick={handleSaveCandidate} disabled={savingCand}>
            {savingCand ? 'Menyimpan...' : 'Simpan Kandidat'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Bulk Import CSV */}
      {selectedRequisition && (
        <CandidateBulkImportDialog
          open={importDialogOpen}
          orgId={org.id}
          requisitionId={selectedRequisition.id}
          requisitionCode={selectedRequisition.code}
          onClose={() => setImportDialogOpen(false)}
          onImported={() => {
            void queryClient.invalidateQueries({
              queryKey: ['corporate', org.id, 'req', selectedRequisition.id, 'candidates'],
            });
            void queryClient.invalidateQueries({ queryKey: ['corporate', org.id, 'requisitions'] });
          }}
        />
      )}

      {/* Dialog Buat Undangan Privat */}
      {selectedRequisition && (
        <CreateInvitationDialog
          open={inviteDialogOpen}
          orgId={org.id}
          requisitionId={selectedRequisition.id}
          stages={stagesQuery.data ?? []}
          exams={examsQuery.data?.results ?? []}
          selectedCandidates={selectedCandidateRecords}
          onClose={() => setInviteDialogOpen(false)}
          onCreated={(created) => {
            setSelectedCandIds([]);
            setActiveTab(2);
            setFeedback(
              `${created.length} tautan undangan privat berhasil dibuat. Gunakan ikon Salin untuk membagikan tautan.`,
            );
            void queryClient.invalidateQueries({
              queryKey: ['corporate', org.id, 'req', selectedRequisition.id, 'invitations'],
            });
            void queryClient.invalidateQueries({
              queryKey: ['corporate', org.id, 'req', selectedRequisition.id, 'candidates'],
            });
          }}
        />
      )}
    </Stack>
  );
}
