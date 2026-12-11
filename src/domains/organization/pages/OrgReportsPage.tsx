import { useEffect, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  LinearProgress,
  MenuItem,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import PersonSearchOutlinedIcon from '@mui/icons-material/PersonSearchOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { ADMIN_ROLES } from '@/core/auth/auth.types';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';

import {
  exportOrgSessionScoresCsv,
  getOrgAcademicReport,
  getOrgStudentReport,
  listOrgBranches,
  listOrgClasses,
  listOrgExams,
  listOrgExamSessions,
  listOrgRanking,
} from '../api/organizationApi';
import OrgStudentReportDialog, { StudentReportBody } from '../components/OrgStudentReportDialog';
import { useOrganizationDetail } from '../hooks/useOrganizations';
import { useOrgContextStore } from '../stores/orgContextStore';
import {
  hasOrgRole,
  ORG_REPORTING_ROLES,
  type OrganizationRecord,
} from '../types/organization.types';

export default function OrgReportsPage() {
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
    return <LoadingState message="Memuat laporan akademik & ranking institusi..." />;
  }

  if (orgQuery.isError || !orgQuery.data) {
    return (
      <ErrorState
        message={getApiErrorMessage(orgQuery.error, 'Gagal memuat organisasi.') ?? 'Error'}
      />
    );
  }

  return <OrgReportsContent key={orgQuery.data.id} org={orgQuery.data} />;
}

function OrgReportsContent({ org }: { org: OrganizationRecord }) {
  const user = useAuthStore((state) => state.user);
  const isPlatformAdmin = userHasAnyRole(user, ADMIN_ROLES);
  const isReportingStaff = hasOrgRole(org.my_role, ORG_REPORTING_ROLES, isPlatformAdmin);

  const [activeTab, setActiveTab] = useState(0);
  const [examFilter, setExamFilter] = useState('');
  const [sessionFilter, setSessionFilter] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [rankPage, setRankPage] = useState(1);
  const [rankPageSize, setRankPageSize] = useState(20);
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [exportError, setExportError] = useState('');

  const parsedExamId = examFilter ? Number(examFilter) : null;
  const parsedSessionId = sessionFilter ? Number(sessionFilter) : null;
  const parsedBranchId = branchFilter ? Number(branchFilter) : null;
  const parsedClassId = classFilter ? Number(classFilter) : null;

  const examsQuery = useQuery({
    queryKey: ['org-exams-options', org.id],
    queryFn: () => listOrgExams(org.id, { page: 1, page_size: 100 }),
    staleTime: 60_000,
  });

  const sessionsQuery = useQuery({
    queryKey: ['org-exam-sessions-options', org.id, parsedExamId],
    queryFn: () => listOrgExamSessions(org.id, parsedExamId as number, { page: 1, page_size: 100 }),
    enabled: Boolean(parsedExamId && isReportingStaff),
    staleTime: 60_000,
  });

  const branchesQuery = useQuery({
    queryKey: ['org-branches-options', org.id],
    queryFn: () => listOrgBranches(org.id, { page: 1, page_size: 100 }),
    enabled: isReportingStaff,
    staleTime: 60_000,
  });

  const classesQuery = useQuery({
    queryKey: ['org-classes-options', org.id],
    queryFn: () => listOrgClasses(org.id, { page: 1, page_size: 100 }),
    staleTime: 60_000,
  });

  const overviewQuery = useQuery({
    queryKey: [
      'org-reports-overview',
      org.id,
      parsedExamId,
      parsedSessionId,
      parsedBranchId,
      parsedClassId,
    ],
    queryFn: () =>
      getOrgAcademicReport(org.id, {
        exam_id: parsedExamId,
        session_id: parsedSessionId,
        branch_id: parsedBranchId,
        class_group_id: parsedClassId,
      }),
    enabled: isReportingStaff,
  });

  const rankingQuery = useQuery({
    queryKey: [
      'org-reports-ranking',
      org.id,
      parsedExamId,
      parsedSessionId,
      parsedBranchId,
      parsedClassId,
      rankPage,
      rankPageSize,
    ],
    queryFn: () =>
      listOrgRanking(org.id, {
        exam_id: parsedExamId,
        session_id: parsedSessionId,
        branch_id: parsedBranchId,
        class_group_id: parsedClassId,
        page: rankPage,
        page_size: rankPageSize,
      }),
    placeholderData: keepPreviousData,
  });

  const myStudentReportQuery = useQuery({
    queryKey: ['org-my-student-report', org.id, user?.id, parsedExamId],
    queryFn: () =>
      getOrgStudentReport(org.id, user!.id, {
        exam_id: parsedExamId,
      }),
    enabled: !isReportingStaff && Boolean(user?.id) && activeTab === 1,
  });

  const exams = examsQuery.data?.results ?? [];
  const sessions = sessionsQuery.data?.results ?? [];
  const branches = branchesQuery.data?.results ?? [];
  const classes = classesQuery.data?.results ?? [];
  const selectedSession = sessions.find((s) => s.id === parsedSessionId) ?? null;

  const handleExportCsv = async () => {
    if (!parsedSessionId) return;
    setExportingCsv(true);
    setExportError('');
    try {
      await exportOrgSessionScoresCsv(org.id, parsedSessionId, {
        class_group_id: parsedClassId,
        sessionCode: selectedSession?.code,
        orgCode: org.code,
      });
    } catch (err) {
      setExportError(
        getApiErrorMessage(err, 'Gagal mengekspor rekap CSV nilai sesi.') ?? 'Export gagal.',
      );
    } finally {
      setExportingCsv(false);
    }
  };

  return (
    <Box sx={{ pb: 6 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-start' }, gap: 2 }}
      >
        <PageHeader
          title={`Laporan Akademik & Ranking — ${org.name}`}
          description={
            isReportingStaff
              ? 'Pantau rata-rata nilai per kelas/cabang, diagnostik penguasaan mapel/topik/kompetensi, ranking internal, progres siswa, dan ekspor CSV.'
              : 'Lihat peringkat internal institusi dan progres hasil evaluasi ujian Anda.'
          }
        />

        {isReportingStaff && (
          <Button
            variant="contained"
            startIcon={<DownloadOutlinedIcon />}
            disabled={!parsedSessionId || exportingCsv}
            onClick={() => void handleExportCsv()}
            sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
          >
            {exportingCsv
              ? 'Mengekspor...'
              : parsedSessionId
                ? 'Export CSV Nilai Sesi'
                : 'Pilih Ujian & Sesi untuk Export CSV'}
          </Button>
        )}
      </Stack>

      {exportError && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>
          {exportError}
        </Alert>
      )}

      {/* Global Filters */}
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ mb: 2.5, flexWrap: 'wrap' }}>
        <TextField
          select
          size="small"
          label="Filter Ujian"
          value={examFilter}
          onChange={(event) => {
            setExamFilter(event.target.value);
            setSessionFilter('');
            setRankPage(1);
          }}
          sx={{ minWidth: 220 }}
        >
          <MenuItem value="">Semua Ujian Institusi</MenuItem>
          {exams.map((exam) => (
            <MenuItem key={exam.id} value={String(exam.id)}>
              {exam.title}
            </MenuItem>
          ))}
        </TextField>

        {isReportingStaff && (
          <TextField
            select
            size="small"
            label="Filter Sesi"
            value={sessionFilter}
            onChange={(event) => {
              setSessionFilter(event.target.value);
              setRankPage(1);
            }}
            disabled={!parsedExamId}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">Semua Sesi</MenuItem>
            {sessions.map((s) => (
              <MenuItem key={s.id} value={String(s.id)}>
                {s.code} &mdash; {s.title}
              </MenuItem>
            ))}
          </TextField>
        )}

        {isReportingStaff && (
          <TextField
            select
            size="small"
            label="Filter Cabang"
            value={branchFilter}
            onChange={(event) => {
              setBranchFilter(event.target.value);
              setRankPage(1);
            }}
            sx={{ minWidth: 170 }}
          >
            <MenuItem value="">Semua Cabang</MenuItem>
            {branches.map((br) => (
              <MenuItem key={br.id} value={String(br.id)}>
                {br.code} &mdash; {br.name}
              </MenuItem>
            ))}
          </TextField>
        )}

        <TextField
          select
          size="small"
          label="Filter Kelas / Batch"
          value={classFilter}
          onChange={(event) => {
            setClassFilter(event.target.value);
            setRankPage(1);
          }}
          sx={{ minWidth: 190 }}
        >
          <MenuItem value="">Semua Kelas</MenuItem>
          {classes.map((cls) => (
            <MenuItem key={cls.id} value={String(cls.id)}>
              {cls.code} &mdash; {cls.name}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        {isReportingStaff ? (
          <Tabs value={activeTab} onChange={(_, next: number) => setActiveTab(next)}>
            <Tab label="Ringkasan & Diagnostik" />
            <Tab label="Ranking Internal & Rapor Siswa" />
          </Tabs>
        ) : (
          <Tabs value={activeTab} onChange={(_, next: number) => setActiveTab(next)}>
            <Tab label="Ranking Internal" />
            <Tab label="Rapor Progres Saya" />
          </Tabs>
        )}
      </Box>

      {/* STAFF TAB 0: OVERVIEW & DIAGNOSTICS */}
      {isReportingStaff && activeTab === 0 && (
        <Box>
          {overviewQuery.isLoading ? (
            <LoadingState message="Menghitung analitik akademik institusi..." />
          ) : overviewQuery.isError || !overviewQuery.data ? (
            <ErrorState
              message={
                getApiErrorMessage(overviewQuery.error, 'Gagal memuat ringkasan akademik.') ??
                'Error'
              }
            />
          ) : (
            <Stack sx={{ gap: 3 }}>
              <Grid container spacing={2}>
                {[
                  {
                    label: 'Total Attempt Selesai',
                    value: overviewQuery.data.overview.attempt_count.toLocaleString('id-ID'),
                  },
                  {
                    label: 'Peserta Unik',
                    value: overviewQuery.data.overview.participant_count.toLocaleString('id-ID'),
                  },
                  {
                    label: 'Rata-rata Skor',
                    value: `${overviewQuery.data.overview.avg_percentage.toFixed(1)}%`,
                  },
                  {
                    label: 'Tertinggi / Terendah',
                    value: `${overviewQuery.data.overview.highest_percentage.toFixed(1)}% / ${overviewQuery.data.overview.lowest_percentage.toFixed(1)}%`,
                  },
                  {
                    label: 'Memenuhi Ambang Batas',
                    value:
                      overviewQuery.data.overview.pass_rate_percentage !== null
                        ? `${overviewQuery.data.overview.pass_rate_percentage.toFixed(1)}%`
                        : '-',
                  },
                ].map((kpi) => (
                  <Grid key={kpi.label} size={{ xs: 6, md: 4, lg: 2.4 }}>
                    <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
                      <CardContent sx={{ p: 2 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                          {kpi.label}
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 900, color: '#0b1c30', mt: 0.5 }}>
                          {kpi.value}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              {/* Breakdown per Class & Branch */}
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, lg: 7 }}>
                  <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
                    <CardContent sx={{ p: 2.5 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.5 }}>
                        Performa per Kelas / Batch
                      </Typography>
                      {overviewQuery.data.by_class_group.length === 0 ? (
                        <Alert severity="info">Belum ada data nilai terhubung ke kelas.</Alert>
                      ) : (
                        <Box sx={{ overflowX: 'auto' }}>
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>Kelas</TableCell>
                                <TableCell>Cabang</TableCell>
                                <TableCell align="center">Peserta</TableCell>
                                <TableCell align="right">Rata-rata</TableCell>
                                <TableCell align="right">Memenuhi Batas</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {overviewQuery.data.by_class_group.map((row) => (
                                <TableRow key={row.class_group_id}>
                                  <TableCell sx={{ fontWeight: 700 }}>
                                    {row.class_group_name}{' '}
                                    <Typography component="span" variant="caption" color="text.secondary">
                                      ({row.class_group_code})
                                    </Typography>
                                  </TableCell>
                                  <TableCell>{row.branch_name || '-'}</TableCell>
                                  <TableCell align="center">{row.participant_count}</TableCell>
                                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                                    {row.avg_percentage.toFixed(1)}%
                                  </TableCell>
                                  <TableCell align="right">
                                    {row.pass_rate_percentage !== null
                                      ? `${row.pass_rate_percentage.toFixed(1)}%`
                                      : '-'}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, lg: 5 }}>
                  <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
                    <CardContent sx={{ p: 2.5 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.5 }}>
                        Performa per Cabang
                      </Typography>
                      {overviewQuery.data.by_branch.length === 0 ? (
                        <Alert severity="info">Belum ada data nilai berdasarkan cabang.</Alert>
                      ) : (
                        <Box sx={{ overflowX: 'auto' }}>
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>Cabang</TableCell>
                                <TableCell align="center">Peserta</TableCell>
                                <TableCell align="right">Rata-rata</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {overviewQuery.data.by_branch.map((row) => (
                                <TableRow key={row.branch_id}>
                                  <TableCell sx={{ fontWeight: 700 }}>{row.branch_name}</TableCell>
                                  <TableCell align="center">{row.participant_count}</TableCell>
                                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                                    {row.avg_percentage.toFixed(1)}%
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              {/* Diagnostics: Subject, Topic, Competency */}
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, md: 4 }}>
                  <Card elevation={0} sx={{ height: '100%', borderRadius: 3, border: '1px solid #e5eeff' }}>
                    <CardContent sx={{ p: 2.5 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.5 }}>
                        Diagnostik Mata Pelajaran
                      </Typography>
                      {overviewQuery.data.subject_diagnostics.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                          Belum ada data mapel pada soal ujian.
                        </Typography>
                      ) : (
                        <Stack sx={{ gap: 1.25 }}>
                          {overviewQuery.data.subject_diagnostics.map((sub) => (
                            <Box key={sub.subject_id}>
                              <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                  {sub.subject_name}
                                </Typography>
                                <Typography variant="body2" sx={{ fontWeight: 800 }}>
                                  {sub.percentage.toFixed(1)}%
                                </Typography>
                              </Stack>
                              <LinearProgress
                                variant="determinate"
                                value={Math.min(100, sub.percentage)}
                                sx={{ mt: 0.5, height: 6, borderRadius: 99 }}
                              />
                            </Box>
                          ))}
                        </Stack>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                  <Card elevation={0} sx={{ height: '100%', borderRadius: 3, border: '1px solid #e5eeff' }}>
                    <CardContent sx={{ p: 2.5 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.5 }}>
                        Topik Terlemah (Prioritas Remedial)
                      </Typography>
                      {overviewQuery.data.topic_diagnostics.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                          Belum ada data topik pada soal ujian.
                        </Typography>
                      ) : (
                        <Stack sx={{ gap: 1.25 }}>
                          {overviewQuery.data.topic_diagnostics.slice(0, 6).map((topic) => (
                            <Box key={topic.topic_id}>
                              <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                  {topic.topic_name}
                                </Typography>
                                <Typography variant="body2" sx={{ fontWeight: 800 }}>
                                  {topic.percentage.toFixed(1)}%
                                </Typography>
                              </Stack>
                              <LinearProgress
                                variant="determinate"
                                value={Math.min(100, topic.percentage)}
                                color={topic.percentage < 60 ? 'warning' : 'primary'}
                                sx={{ mt: 0.5, height: 6, borderRadius: 99 }}
                              />
                            </Box>
                          ))}
                        </Stack>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                  <Card elevation={0} sx={{ height: '100%', borderRadius: 3, border: '1px solid #e5eeff' }}>
                    <CardContent sx={{ p: 2.5 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.5 }}>
                        Diagnostik Kompetensi
                      </Typography>
                      {overviewQuery.data.competency_diagnostics.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                          Belum ada data kompetensi pada soal ujian.
                        </Typography>
                      ) : (
                        <Stack sx={{ gap: 1.25 }}>
                          {overviewQuery.data.competency_diagnostics.slice(0, 6).map((comp) => (
                            <Box key={comp.competency_id}>
                              <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                  {comp.competency_name}
                                </Typography>
                                <Typography variant="body2" sx={{ fontWeight: 800 }}>
                                  {comp.percentage.toFixed(1)}%
                                </Typography>
                              </Stack>
                              <LinearProgress
                                variant="determinate"
                                value={Math.min(100, comp.percentage)}
                                color="info"
                                sx={{ mt: 0.5, height: 6, borderRadius: 99 }}
                              />
                            </Box>
                          ))}
                        </Stack>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Stack>
          )}
        </Box>
      )}

      {/* RANKING INTERNAL (Staff Tab 1 OR Student Tab 0) */}
      {((isReportingStaff && activeTab === 1) || (!isReportingStaff && activeTab === 0)) && (
        <Box>
          {rankingQuery.isLoading ? (
            <LoadingState message="Memuat peringkat internal institusi..." />
          ) : rankingQuery.isError ? (
            <ErrorState
              message={getApiErrorMessage(rankingQuery.error, 'Gagal memuat ranking.') ?? 'Error'}
            />
          ) : (
            <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell align="center">Rank Org</TableCell>
                      <TableCell align="center">Rank Cabang</TableCell>
                      <TableCell align="center">Rank Kelas</TableCell>
                      <TableCell>Peserta</TableCell>
                      <TableCell>Kelas / Cabang</TableCell>
                      <TableCell align="right">Skor</TableCell>
                      <TableCell>Ambang Batas</TableCell>
                      {isReportingStaff && <TableCell align="right">Rapor</TableCell>}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(rankingQuery.data?.results ?? []).length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={isReportingStaff ? 8 : 7} align="center" sx={{ py: 4 }}>
                          <Typography variant="body2" color="text.secondary">
                            Belum ada data peringkat untuk filter ini.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      (rankingQuery.data?.results ?? []).map((row) => (
                        <TableRow key={row.attempt_id} hover>
                          <TableCell align="center" sx={{ fontWeight: 900, color: '#1d4ed8' }}>
                            #{row.org_rank}
                          </TableCell>
                          <TableCell align="center">
                            {row.branch_rank ? `#${row.branch_rank}` : '-'}
                          </TableCell>
                          <TableCell align="center">
                            {row.class_rank ? `#${row.class_rank}` : '-'}
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                {row.full_name}
                              </Typography>
                              {row.is_anonymized && (
                                <Chip
                                  size="small"
                                  variant="outlined"
                                  icon={<VisibilityOffOutlinedIcon />}
                                  label="Anonim"
                                  sx={{ height: 20, fontSize: 10 }}
                                />
                              )}
                            </Stack>
                            {!row.is_anonymized && (
                              <Typography variant="caption" color="text.secondary">
                                @{row.username}
                                {row.member_code ? ` • ${row.member_code}` : ''}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">{row.class_group_name || '-'}</Typography>
                            {row.branch_name && (
                              <Typography variant="caption" color="text.secondary">
                                {row.branch_name}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" sx={{ fontWeight: 800 }}>
                              {Number(row.percentage).toFixed(1)}%
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {Number(row.total_score)} / {Number(row.max_score)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            {row.is_passed === true ? (
                              <Chip size="small" color="success" label="Memenuhi Batas" />
                            ) : row.is_passed === false ? (
                              <Chip size="small" color="warning" label="Belum Memenuhi" />
                            ) : (
                              '-'
                            )}
                          </TableCell>
                          {isReportingStaff && (
                            <TableCell align="right">
                              {row.participant_id && (
                                <Button
                                  size="small"
                                  variant="outlined"
                                  startIcon={<PersonSearchOutlinedIcon />}
                                  onClick={() => setSelectedStudentId(row.participant_id)}
                                >
                                  Detail
                                </Button>
                              )}
                            </TableCell>
                          )}
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </Box>
              <ServerTablePagination
                count={rankingQuery.data?.count ?? 0}
                page={rankPage}
                pageSize={rankPageSize}
                onPageChange={setRankPage}
                onPageSizeChange={(next) => {
                  setRankPageSize(next);
                  setRankPage(1);
                }}
              />
            </Card>
          )}
        </Box>
      )}

      {/* STUDENT TAB 1: OWN REPORT */}
      {!isReportingStaff && activeTab === 1 && (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
          <CardContent sx={{ p: 3 }}>
            {myStudentReportQuery.isLoading ? (
              <LoadingState message="Memuat rapor progres Anda..." />
            ) : myStudentReportQuery.isError || !myStudentReportQuery.data ? (
              <ErrorState
                message={
                  getApiErrorMessage(myStudentReportQuery.error, 'Gagal memuat rapor Anda.') ??
                  'Error'
                }
              />
            ) : (
              <StudentReportBody report={myStudentReportQuery.data} />
            )}
          </CardContent>
        </Card>
      )}

      <OrgStudentReportDialog
        open={Boolean(selectedStudentId)}
        orgId={org.id}
        studentUserId={selectedStudentId}
        examId={parsedExamId}
        onClose={() => setSelectedStudentId(null)}
      />
    </Box>
  );
}
