import { useEffect, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { startAttempt } from '@/domains/assessment/attempt/api/attemptApi';
import StartExamDialog from '@/domains/assessment/exam/components/StartExamDialog';
import type { Exam } from '@/domains/assessment/exam/types/exam.types';
import { extractActiveAttemptConflict } from '@/domains/assessment/exam/utils/startAttemptConflict';

import { listMyOrgSessions } from '../api/organizationApi';
import { useOrganizationDetail } from '../hooks/useOrganizations';
import { useOrgContextStore } from '../stores/orgContextStore';
import type { OrgExamSessionRecord } from '../types/organization.types';
import { getSessionTypeColor } from '../utils/orgHelpers';

export default function OrgMySessionsPage() {
  const params = useParams();
  const navigate = useNavigate();
  const orgId = Number(params.orgId);
  const validOrgId = Number.isInteger(orgId) && orgId > 0 ? orgId : null;
  const setActiveOrgId = useOrgContextStore((state) => state.setActiveOrgId);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [activeSession, setActiveSession] = useState<OrgExamSessionRecord | null>(null);
  const [dialogMode, setDialogMode] = useState<'token' | 'resume' | null>(null);
  const [conflictAttemptId, setConflictAttemptId] = useState<number | null>(null);
  const [conflictMessage, setConflictMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (validOrgId) {
      setActiveOrgId(validOrgId);
    }
  }, [setActiveOrgId, validOrgId]);

  const orgQuery = useOrganizationDetail(validOrgId);
  const sessionsQuery = useQuery({
    queryKey: ['org-my-sessions', validOrgId, page, pageSize],
    queryFn: () => listMyOrgSessions(validOrgId as number, { page, page_size: pageSize }),
    enabled: Boolean(validOrgId),
    placeholderData: keepPreviousData,
  });

  const startMutation = useMutation({
    mutationFn: ({
      session,
      accessToken,
      resumeIfActive,
    }: {
      session: OrgExamSessionRecord;
      accessToken?: string;
      resumeIfActive?: boolean;
    }) =>
      startAttempt(session.exam, {
        session_id: session.id,
        access_token: accessToken,
        resume_if_active: resumeIfActive,
      }),
    onSuccess: (attempt) => {
      setDialogMode(null);
      setActiveSession(null);
      setActionError(null);
      navigate(`/attempts/${attempt.id}`);
    },
    onError: (err, variables) => {
      const conflict = extractActiveAttemptConflict(err);
      if (conflict) {
        setActiveSession(variables.session);
        setConflictAttemptId(conflict.activeAttemptId);
        setConflictMessage(conflict.detail);
        setDialogMode('resume');
        setActionError(null);
        return;
      }
      setActionError(
        getApiErrorMessage(err, 'Gagal memulai sesi ujian. Periksa jadwal atau token Anda.') ??
          'Gagal memulai ujian.',
      );
    },
  });

  const handleStartClick = (session: OrgExamSessionRecord) => {
    setActionError(null);
    setConflictAttemptId(null);
    setConflictMessage(null);
    setActiveSession(session);
    if (session.requires_token) {
      setDialogMode('token');
      return;
    }
    startMutation.mutate({ session });
  };

  if (!validOrgId) {
    return (
      <Alert severity="error" sx={{ borderRadius: 3 }}>
        ID organisasi pada URL tidak valid.
      </Alert>
    );
  }

  if (orgQuery.isLoading || sessionsQuery.isLoading) {
    return <LoadingState message="Memuat jadwal sesi ujian institusi Anda..." />;
  }

  if (orgQuery.isError || sessionsQuery.isError) {
    const err = sessionsQuery.error ?? orgQuery.error;
    return (
      <ErrorState
        message={
          getApiErrorMessage(err, 'Gagal memuat jadwal sesi ujian institusi.') ?? 'Gagal memuat data.'
        }
      />
    );
  }

  const org = orgQuery.data;
  const sessions = sessionsQuery.data?.results ?? [];
  const totalCount = sessionsQuery.data?.count ?? 0;

  const dialogExamStub: Exam | null = activeSession
    ? ({
        id: activeSession.exam,
        title: `${activeSession.title} (${activeSession.code})`,
        description: '',
        duration: 0,
        is_active: true,
        requires_token: activeSession.requires_token,
      } as Exam)
    : null;

  return (
    <Box sx={{ pb: 6 }}>
      <PageHeader
        title={`Jadwal Sesi Ujian — ${org?.name ?? `Institusi #${validOrgId}`}`}
        description="Daftar sesi ujian internal institusi (reguler, susulan, maupun remedial) yang dijadwalkan untuk kelas atau akun Anda."
      />

      {actionError && !dialogMode && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: 3 }}>
          {actionError}
        </Alert>
      )}

      {sessions.length === 0 ? (
        <Alert severity="info" sx={{ borderRadius: 3 }}>
          Belum ada sesi ujian aktif atau terjadwal untuk Anda di institusi ini.
        </Alert>
      ) : (
        <>
          <Grid container spacing={2.5}>
            {sessions.map((session) => {
              const isOpen = session.session_status === 'OPEN';
              return (
                <Grid key={session.id} size={{ xs: 12, md: 6 }}>
                  <Card
                    elevation={0}
                    sx={{
                      height: '100%',
                      borderRadius: 3,
                      border: '1px solid',
                      borderColor: isOpen ? '#93c5fd' : '#e5eeff',
                    }}
                  >
                    <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 1.5, height: '100%' }}>
                      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 800, color: '#0b1c30' }}>
                            {session.title}
                          </Typography>
                          <Typography variant="caption" sx={{ fontFamily: 'monospace', color: '#64748b' }}>
                            Kode Sesi: {session.code}
                          </Typography>
                        </Box>
                        <Stack direction="row" spacing={0.75}>
                          <Chip
                            size="small"
                            color={getSessionTypeColor(session.session_type)}
                            label={session.session_type_label}
                          />
                          <Chip
                            size="small"
                            color={isOpen ? 'success' : 'default'}
                            label={session.session_status_label}
                          />
                        </Stack>
                      </Stack>

                      <Stack sx={{ gap: 0.75, color: '#475569' }}>
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                          <CalendarMonthOutlinedIcon fontSize="small" color="primary" />
                          <Typography variant="body2">
                            {new Date(session.starts_at).toLocaleString('id-ID')} &mdash;{' '}
                            {new Date(session.ends_at).toLocaleString('id-ID')}
                          </Typography>
                        </Stack>
                        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
                          {session.requires_token && (
                            <Chip
                              size="small"
                              variant="outlined"
                              icon={<KeyOutlinedIcon />}
                              label="Memerlukan Token Pengawas"
                            />
                          )}
                          {session.allow_late_join_minutes > 0 && (
                            <Chip
                              size="small"
                              variant="outlined"
                              label={`Toleransi terlambat: ${session.allow_late_join_minutes} menit`}
                            />
                          )}
                        </Stack>
                      </Stack>

                      <Box sx={{ mt: 'auto', pt: 1 }}>
                        <Button
                          fullWidth
                          variant="contained"
                          startIcon={<PlayArrowOutlinedIcon />}
                          disabled={!isOpen || startMutation.isPending}
                          onClick={() => handleStartClick(session)}
                        >
                          {!isOpen
                            ? 'Sesi Belum Dibuka'
                            : startMutation.isPending && activeSession?.id === session.id
                              ? 'Membuka Ujian...'
                              : 'Mulai / Lanjutkan Ujian'}
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          <Box sx={{ mt: 2 }}>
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
        </>
      )}

      <StartExamDialog
        open={Boolean(dialogMode && activeSession)}
        exam={dialogExamStub}
        mode={dialogMode ?? 'token'}
        activeAttemptId={conflictAttemptId}
        conflictMessage={conflictMessage}
        errorMessage={actionError}
        isSubmitting={startMutation.isPending}
        onClose={() => {
          setDialogMode(null);
          setActiveSession(null);
          setActionError(null);
        }}
        onSubmitToken={(token) => {
          if (activeSession) {
            startMutation.mutate({ session: activeSession, accessToken: token });
          }
        }}
        onResumeAttempt={(token) => {
          if (activeSession) {
            startMutation.mutate({
              session: activeSession,
              accessToken: token,
              resumeIfActive: true,
            });
          }
        }}
      />
    </Box>
  );
}
