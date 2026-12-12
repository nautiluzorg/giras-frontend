
import { useState } from 'react';
import {
  Alert,
  Box,
  Card,
  Typography,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Divider,
  Chip,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';

import {
  Link,
  useNavigate,
  useParams,
} from 'react-router-dom';

import PageHeader from '@/components/ui/PageHeader';
import LoadingState from '@/components/ui/LoadingState';
import ErrorState from '@/components/ui/ErrorState';
import GirasButton from '@/components/ui/GirasButton';
import GirasCard from '@/components/ui/GirasCard';

import { getApiErrorMessage } from '@/core/api/apiError';

import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';

import { getExamLeaderboard } from '../api/examApi';
import StartExamDialog from '../components/StartExamDialog';
import { extractActiveAttemptConflict } from '../utils/startAttemptConflict';
import { useExam } from '../hooks/useExam';
import { useStartAttempt } from '../../attempt/hooks/useStartAttempts';

interface StartDialogState {
  mode: 'token' | 'resume';
  activeAttemptId?: number | null;
  conflictMessage?: string | null;
  errorMessage?: string | null;
}

export default function ExamDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [startDialog, setStartDialog] = useState<StartDialogState | null>(null);

  const examId = Number(id);

  // Mengambil detail exam
  const {
    data: exam,
    isLoading,
    isError,
  } = useExam(examId);

  // Mutation untuk membuat Attempt baru
  const startAttemptMutation = useStartAttempt();

  const leaderboardQuery = useQuery({
    queryKey: ['exam-leaderboard', examId],
    queryFn: () => getExamLeaderboard(examId),
    enabled: Boolean(examId),
  });

  if (isLoading) {
    return (
      <LoadingState
        message="Memuat detail tryout..."
      />
    );
  }

  if (isError || !exam) {
    return (
      <ErrorState
        message="Gagal mengambil detail tryout."
      />
    );
  }

  return (
    <Box>
      <PageHeader
        title={exam.title}
        description="Detail tryout yang akan kamu kerjakan."
      />

      <GirasCard
        sx={{
          p: 3,
          mt: 3,
        }}
      >
        <Stack spacing={3}>

          {/* Informasi Tryout */}
          <Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                mb: 1,
              }}
            >
              Informasi Tryout
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
            >
              Berikut informasi mengenai tryout yang
              akan kamu kerjakan.
            </Typography>
          </Box>

          <Divider />

          {/* Durasi dan Status */}
          <Stack
            direction={{
              xs: 'column',
              sm: 'row',
            }}
            spacing={2}
          >

            {/* Durasi */}
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Durasi
              </Typography>

              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  mt: 0.5,
                }}
              >
                {exam.duration} menit
              </Typography>
            </Box>

            {/* Status */}
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Status
              </Typography>

              <Box sx={{ mt: 0.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip
                  label={exam.is_active ? 'Aktif' : 'Tidak Aktif'}
                  color={exam.is_active ? 'success' : 'default'}
                  size="small"
                />
                {exam.assessment_status_label && (
                  <Chip
                    label={exam.assessment_status_label}
                    color="primary"
                    variant="outlined"
                    size="small"
                  />
                )}
                {exam.requires_token && (
                  <Chip
                    icon={<KeyOutlinedIcon sx={{ fontSize: 15 }} />}
                    label="Perlu Token"
                    color="warning"
                    variant="outlined"
                    size="small"
                  />
                )}
              </Box>
            </Box>

          </Stack>

          {exam.effective_disclaimer && (
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              {exam.effective_disclaimer}
            </Alert>
          )}

          <Divider />

          {startAttemptMutation.isError && !startDialog && (
            <Alert severity="error">
              {getApiErrorMessage(
                startAttemptMutation.error,
                'Gagal memulai ujian. Pastikan exam sudah memiliki revisi yang dipublish.',
              )}
            </Alert>
          )}

          {/* Action Buttons */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 2,
              flexWrap: 'wrap',
            }}
          >

            {/* Kembali */}
            <GirasButton
              component={Link}
              to="/exams"
              variant="outlined"
            >
              Kembali
            </GirasButton>

            {/* Mulai Tryout */}
            <GirasButton
              variant="contained"
              disabled={
                !exam.is_active ||
                startAttemptMutation.isPending
              }
              onClick={() => {
                if (exam.requires_token) {
                  setStartDialog({ mode: 'token', errorMessage: null });
                  return;
                }
                startAttemptMutation.mutate(
                  { examId: exam.id },
                  {
                    onSuccess: (attempt) => {
                      navigate(`/attempts/${attempt.id}`);
                    },
                    onError: (error) => {
                      const conflict = extractActiveAttemptConflict(error);
                      if (conflict) {
                        setStartDialog({
                          mode: 'resume',
                          activeAttemptId: conflict.activeAttemptId,
                          conflictMessage: conflict.detail,
                          errorMessage: null,
                        });
                      }
                    },
                  },
                );
              }}
            >
              {startAttemptMutation.isPending
                ? 'Memulai...'
                : 'Mulai Tryout'}
            </GirasButton>

          </Box>

        </Stack>
      </GirasCard>

      <Card sx={{ p: 3, mt: 3, borderRadius: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
          Peringkat Tryout (Leaderboard)
        </Typography>
        {leaderboardQuery.isLoading ? (
          <LoadingState message="Memuat peringkat tryout..." />
        ) : leaderboardQuery.isError ? (
          <Alert severity="error">Gagal memuat daftar peringkat tryout.</Alert>
        ) : !leaderboardQuery.data?.length ? (
          <Alert severity="info">Belum ada peserta yang menyelesaikan tryout ini.</Alert>
        ) : (
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 520 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Peringkat</TableCell>
                  <TableCell>Peserta</TableCell>
                  <TableCell align="right">Skor</TableCell>
                  <TableCell align="right">Persentase</TableCell>
                  <TableCell align="center">Kelulusan</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leaderboardQuery.data.map((entry) => (
                  <TableRow key={entry.attempt_id}>
                    <TableCell>
                      <strong>#{entry.rank}</strong>
                    </TableCell>
                    <TableCell>{entry.username}</TableCell>
                    <TableCell align="right">
                      {entry.total_score} / {entry.max_score}
                    </TableCell>
                    <TableCell align="right">{Number(entry.percentage).toFixed(1)}%</TableCell>
                    <TableCell align="center">
                      {entry.is_passed === true ? (
                        <Chip size="small" color="success" label="Memenuhi Batas" />
                      ) : entry.is_passed === false ? (
                        <Chip size="small" color="error" label="Belum Memenuhi" />
                      ) : (
                        <Chip size="small" label="-" />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}
      </Card>

      <StartExamDialog
        open={Boolean(startDialog)}
        exam={exam}
        mode={startDialog?.mode ?? 'token'}
        activeAttemptId={startDialog?.activeAttemptId}
        conflictMessage={startDialog?.conflictMessage}
        errorMessage={startDialog?.errorMessage}
        isSubmitting={startAttemptMutation.isPending}
        onClose={() => setStartDialog(null)}
        onSubmitToken={(accessToken) => {
          startAttemptMutation.mutate(
            { examId: exam.id, access_token: accessToken },
            {
              onSuccess: (attempt) => {
                setStartDialog(null);
                navigate(`/attempts/${attempt.id}`);
              },
              onError: (error) => {
                const conflict = extractActiveAttemptConflict(error);
                if (conflict) {
                  setStartDialog({
                    mode: 'resume',
                    activeAttemptId: conflict.activeAttemptId,
                    conflictMessage: conflict.detail,
                    errorMessage: null,
                  });
                  return;
                }
                setStartDialog((prev) =>
                  prev
                    ? {
                        ...prev,
                        errorMessage:
                          getApiErrorMessage(error, 'Token akses tidak valid atau sesi belum aktif.') ??
                          'Token akses tidak valid.',
                      }
                    : prev,
                );
              },
            },
          );
        }}
        onResumeAttempt={(accessToken) => {
          startAttemptMutation.mutate(
            {
              examId: exam.id,
              resume_if_active: true,
              access_token: accessToken,
            },
            {
              onSuccess: (attempt) => {
                setStartDialog(null);
                navigate(`/attempts/${attempt.id}`);
              },
              onError: (error) => {
                setStartDialog((prev) =>
                  prev
                    ? {
                        ...prev,
                        errorMessage:
                          getApiErrorMessage(error, 'Gagal melanjutkan attempt aktif.') ??
                          'Gagal melanjutkan attempt aktif.',
                      }
                    : prev,
                );
              },
            },
          );
        }}
      />
    </Box>
  );
}

