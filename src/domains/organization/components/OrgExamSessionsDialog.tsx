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
  FormControl,
  IconButton,
  InputLabel,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Select,
  Stack,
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
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import MonitorHeartOutlinedIcon from '@mui/icons-material/MonitorHeartOutlined';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';

import LoadingState from '@/components/ui/LoadingState';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';

import {
  createOrgExamSession,
  exportOrgSessionScoresCsv,
  listOrgClasses,
  listOrgExamSessions,
  listOrgMembers,
  updateOrgExamSession,
} from '../api/organizationApi';
import {
  ORG_SESSION_STATUS_OPTIONS,
  ORG_SESSION_TYPE_OPTIONS,
  type OrgExamRecord,
  type OrgExamSessionRecord,
  type OrgSessionStatus,
  type OrgSessionType,
} from '../types/organization.types';
import { getSessionTypeColor } from '../utils/orgHelpers';

function toLocalInput(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

interface OrgExamSessionsDialogProps {
  open: boolean;
  orgId: number;
  exam: OrgExamRecord | null;
  canEdit: boolean;
  onClose: () => void;
}

export default function OrgExamSessionsDialog({
  open,
  orgId,
  exam,
  canEdit,
  onClose,
}: OrgExamSessionsDialogProps) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [typeFilter, setTypeFilter] = useState<OrgSessionType | ''>('');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<OrgExamSessionRecord | null>(null);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [sessionType, setSessionType] = useState<OrgSessionType>('REGULAR');
  const [sessionStatus, setSessionStatus] = useState<OrgSessionStatus>('OPEN');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [lateJoin, setLateJoin] = useState('15');
  const [accessToken, setAccessToken] = useState('');
  const [maxParticipants, setMaxParticipants] = useState('');
  const [targetClasses, setTargetClasses] = useState<number[]>([]);
  const [eligibleUsers, setEligibleUsers] = useState<number[]>([]);
  const [formError, setFormError] = useState('');

  const sessionsQuery = useQuery({
    queryKey: ['org-exam-sessions', orgId, exam?.id, typeFilter, page, pageSize],
    queryFn: () =>
      listOrgExamSessions(orgId, exam!.id, {
        session_type: typeFilter || undefined,
        page,
        page_size: pageSize,
      }),
    enabled: open && Boolean(exam?.id),
    placeholderData: keepPreviousData,
  });

  const classesQuery = useQuery({
    queryKey: ['org-classes-options', orgId],
    queryFn: () => listOrgClasses(orgId, { page: 1, page_size: 100, is_active: true }),
    enabled: open && canEdit,
    staleTime: 60_000,
  });

  const studentsQuery = useQuery({
    queryKey: ['org-students-options', orgId],
    queryFn: () => listOrgMembers(orgId, { role: 'STUDENT', is_active: true, page: 1, page_size: 100 }),
    enabled: open && canEdit,
    staleTime: 60_000,
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      const parsedStart = new Date(startsAt);
      const parsedEnd = new Date(endsAt);
      const payload = {
        code: code.trim().toUpperCase(),
        title: title.trim(),
        session_type: sessionType,
        session_status: sessionStatus,
        starts_at: parsedStart.toISOString(),
        ends_at: parsedEnd.toISOString(),
        allow_late_join_minutes: Math.max(0, Number(lateJoin) || 0),
        max_participants: maxParticipants.trim() ? Number(maxParticipants.trim()) : null,
        target_class_groups: targetClasses,
        eligible_users: eligibleUsers,
        ...(accessToken.trim() ? { access_token: accessToken.trim() } : {}),
      };
      return editing
        ? updateOrgExamSession(orgId, editing.id, payload)
        : createOrgExamSession(orgId, exam!.id, payload);
    },
    onSuccess: () => {
      setFormOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['org-exam-sessions', orgId, exam?.id] });
    },
    onError: (err) => {
      setFormError(getApiErrorMessage(err, 'Gagal menyimpan sesi ujian.') ?? 'Gagal menyimpan.');
    },
  });

  const openCreate = () => {
    const now = new Date();
    const later = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    setEditing(null);
    setCode('');
    setTitle('');
    setSessionType('REGULAR');
    setSessionStatus('OPEN');
    setStartsAt(toLocalInput(now.toISOString()));
    setEndsAt(toLocalInput(later.toISOString()));
    setLateJoin('15');
    setAccessToken('');
    setMaxParticipants('');
    setTargetClasses([]);
    setEligibleUsers([]);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (session: OrgExamSessionRecord) => {
    setEditing(session);
    setCode(session.code);
    setTitle(session.title);
    setSessionType(session.session_type);
    setSessionStatus(session.session_status);
    setStartsAt(toLocalInput(session.starts_at));
    setEndsAt(toLocalInput(session.ends_at));
    setLateJoin(String(session.allow_late_join_minutes));
    setAccessToken('');
    setMaxParticipants(session.max_participants ? String(session.max_participants) : '');
    setTargetClasses(session.target_class_groups ?? []);
    setEligibleUsers(session.eligible_users ?? []);
    setFormError('');
    setFormOpen(true);
  };

  const classes = classesQuery.data?.results ?? [];
  const students = studentsQuery.data?.results ?? [];
  const rows = sessionsQuery.data?.results ?? [];
  const totalCount = sessionsQuery.data?.count ?? 0;

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          Sesi Ujian &amp; Live Monitor: {exam?.title}
        </DialogTitle>
        <DialogContent dividers>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            sx={{ mb: 2, justifyContent: 'space-between', alignItems: { sm: 'center' } }}
          >
            <TextField
              select
              size="small"
              label="Jenis Sesi"
              value={typeFilter}
              onChange={(event) => {
                setTypeFilter(event.target.value as OrgSessionType | '');
                setPage(1);
              }}
              sx={{ minWidth: 190 }}
            >
              <MenuItem value="">Semua Jenis</MenuItem>
              {ORG_SESSION_TYPE_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>

            {canEdit && (
              <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={openCreate}>
                Buat Sesi (Reguler / Susulan / Remedial)
              </Button>
            )}
          </Stack>

          {sessionsQuery.isLoading ? (
            <LoadingState message="Memuat daftar sesi ujian..." />
          ) : rows.length === 0 ? (
            <Alert severity="info">
              Belum ada sesi ujian. Buat sesi untuk menentukan jadwal kelas, ujian susulan, atau remedial.
            </Alert>
          ) : (
            <Box sx={{ overflowX: 'auto', border: '1px solid #e5eeff', borderRadius: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Kode &amp; Nama Sesi</TableCell>
                    <TableCell>Jenis</TableCell>
                    <TableCell>Jadwal</TableCell>
                    <TableCell>Target</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Aksi</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((session) => (
                    <TableRow key={session.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {session.title}
                        </Typography>
                        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', mt: 0.25 }}>
                          <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>
                            {session.code}
                          </Typography>
                          {session.requires_token && (
                            <Chip
                              size="small"
                              icon={<KeyOutlinedIcon />}
                              label="Pakai Token"
                              sx={{ height: 20, fontSize: 10 }}
                            />
                          )}
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          color={getSessionTypeColor(session.session_type)}
                          label={session.session_type_label}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" sx={{ display: 'block' }}>
                          {new Date(session.starts_at).toLocaleString('id-ID')}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          s.d. {new Date(session.ends_at).toLocaleString('id-ID')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" sx={{ display: 'block' }}>
                          {session.target_class_groups.length > 0
                            ? `${session.target_class_groups.length} kelas`
                            : 'Semua kelas'}
                        </Typography>
                        {session.eligible_users.length > 0 && (
                          <Typography variant="caption" color="primary.main">
                            +{session.eligible_users.length} siswa khusus
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          color={session.session_status === 'OPEN' ? 'success' : 'default'}
                          label={session.session_status_label}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
                          <Button
                            size="small"
                            variant="outlined"
                            color="primary"
                            startIcon={<MonitorHeartOutlinedIcon />}
                            component={RouterLink}
                            to={`/org/${orgId}/sessions/${session.id}/monitor`}
                            onClick={onClose}
                          >
                            Live Monitor
                          </Button>
                          <Tooltip title="Export CSV Nilai Sesi">
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() =>
                                void exportOrgSessionScoresCsv(orgId, session.id, {
                                  sessionCode: session.code,
                                })
                              }
                            >
                              <DownloadOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          {canEdit && (
                            <Tooltip title="Edit sesi">
                              <IconButton size="small" onClick={() => openEdit(session)}>
                                <EditOutlinedIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose}>Tutup</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editing ? `Edit Sesi ${editing.code}` : 'Buat Sesi Ujian Institusi'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack sx={{ gap: 2, pt: 0.5 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                required
                fullWidth
                label="Kode Sesi"
                placeholder="mis. UTS-XII-SESI1"
                value={code}
                onChange={(event) => setCode(event.target.value)}
              />
              <TextField
                select
                fullWidth
                label="Jenis Sesi"
                value={sessionType}
                onChange={(event) => setSessionType(event.target.value as OrgSessionType)}
              >
                {ORG_SESSION_TYPE_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <TextField
              required
              label="Nama Sesi"
              placeholder="mis. Sesi Pagi Kelas XII IPA"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                required
                type="datetime-local"
                fullWidth
                label="Waktu Mulai"
                slotProps={{ inputLabel: { shrink: true } }}
                value={startsAt}
                onChange={(event) => setStartsAt(event.target.value)}
              />
              <TextField
                required
                type="datetime-local"
                fullWidth
                label="Waktu Berakhir"
                slotProps={{ inputLabel: { shrink: true } }}
                value={endsAt}
                onChange={(event) => setEndsAt(event.target.value)}
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                select
                fullWidth
                label="Status Sesi"
                value={sessionStatus}
                onChange={(event) => setSessionStatus(event.target.value as OrgSessionStatus)}
              >
                {ORG_SESSION_STATUS_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                type="number"
                fullWidth
                label="Toleransi Terlambat (Menit)"
                value={lateJoin}
                onChange={(event) => setLateJoin(event.target.value)}
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                fullWidth
                label={editing ? 'Token Baru (Kosong = Tetap)' : 'Token Akses Sesi (Opsional)'}
                value={accessToken}
                onChange={(event) => setAccessToken(event.target.value)}
              />
              <TextField
                type="number"
                fullWidth
                label="Kuota Maks. Peserta (Opsional)"
                value={maxParticipants}
                onChange={(event) => setMaxParticipants(event.target.value)}
              />
            </Stack>
            <FormControl fullWidth>
              <InputLabel id="session-target-classes-label">Target Kelas / Batch</InputLabel>
              <Select
                labelId="session-target-classes-label"
                multiple
                value={targetClasses}
                onChange={(event) => {
                  const val = event.target.value;
                  setTargetClasses(
                    typeof val === 'string' ? val.split(',').map(Number) : (val as number[]),
                  );
                }}
                input={<OutlinedInput label="Target Kelas / Batch" />}
                renderValue={(selected) =>
                  classes
                    .filter((cls) => selected.includes(cls.id))
                    .map((cls) => cls.code)
                    .join(', ') || 'Semua kelas (terbuka untuk institusi)'
                }
              >
                {classes.map((cls) => (
                  <MenuItem key={cls.id} value={cls.id}>
                    <Checkbox checked={targetClasses.includes(cls.id)} size="small" />
                    <ListItemText primary={`${cls.code} — ${cls.name}`} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel id="session-eligible-users-label">
                Peserta Khusus (Susulan / Remedial)
              </InputLabel>
              <Select
                labelId="session-eligible-users-label"
                multiple
                value={eligibleUsers}
                onChange={(event) => {
                  const val = event.target.value;
                  setEligibleUsers(
                    typeof val === 'string' ? val.split(',').map(Number) : (val as number[]),
                  );
                }}
                input={<OutlinedInput label="Peserta Khusus (Susulan / Remedial)" />}
                renderValue={(selected) =>
                  students
                    .filter((m) => selected.includes(m.user))
                    .map((m) => m.full_name)
                    .join(', ') || 'Tidak ada peserta khusus'
                }
              >
                {students.map((member) => (
                  <MenuItem key={member.user} value={member.user}>
                    <Checkbox checked={eligibleUsers.includes(member.user)} size="small" />
                    <ListItemText
                      primary={`${member.full_name} (@${member.username})`}
                      secondary={member.member_code || member.email}
                    />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setFormOpen(false)} disabled={saveMutation.isPending}>
            Batal
          </Button>
          <Button
            variant="contained"
            disabled={!code.trim() || !title.trim() || !startsAt || !endsAt || saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            {saveMutation.isPending ? 'Menyimpan...' : 'Simpan Sesi'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
