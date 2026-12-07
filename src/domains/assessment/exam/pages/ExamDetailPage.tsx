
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

import { getExamLeaderboard } from '../api/examApi';
import { useExam } from '../hooks/useExam';
import { useStartAttempt } from '../../attempt/hooks/useStartAttempts';

export default function ExamDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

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

              <Box sx={{ mt: 0.5 }}>
                <Chip
                  label={
                    exam.is_active
                      ? 'Aktif'
                      : 'Tidak Aktif'
                  }
                  color={
                    exam.is_active
                      ? 'success'
                      : 'default'
                  }
                  size="small"
                />
              </Box>
            </Box>

          </Stack>

          <Divider />

          {startAttemptMutation.isError && (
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
                startAttemptMutation.mutate(
                  exam.id,
                  {
                    onSuccess: (attempt) => {
                      console.log(
                        'Attempt berhasil dibuat:',
                        attempt
                      );

                      navigate(
                        `/attempts/${attempt.id}`
                      );
                    },

                    onError: (error) => {
                      console.error(
                        'Gagal membuat attempt:',
                        error
                      );
                    },
                  }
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
        {!leaderboardQuery.data?.length ? (
          <Alert severity="info">Belum ada peserta yang menyelesaikan tryout ini.</Alert>
        ) : (
          <Table size="small">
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
                      <Chip size="small" color="success" label="Lulus" />
                    ) : entry.is_passed === false ? (
                      <Chip size="small" color="error" label="Belum Lulus" />
                    ) : (
                      <Chip size="small" label="-" />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </Box>
  );
}

