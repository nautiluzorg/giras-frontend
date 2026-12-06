import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Divider,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import HourglassTopOutlinedIcon from '@mui/icons-material/HourglassTopOutlined';
import { Link as RouterLink, useParams } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import { getApiErrorMessage } from '@/core/api/apiError';

import { useAttemptResult } from '../hooks/useAttemptResult';

export default function AttemptResultPage() {
  const { attemptId } = useParams();
  const attemptIdNumber = Number(attemptId);

  const { data, isLoading, isError, error } = useAttemptResult(attemptIdNumber);

  if (isLoading) {
    return (
      <Box sx={{ p: 4 }}>
        <LoadingState message="Memuat hasil pengerjaan ujian..." />
      </Box>
    );
  }

  if (isError || !data) {
    return (
      <Box sx={{ p: 4, maxWidth: 680, mx: 'auto' }}>
        <ErrorState
          message={
            getApiErrorMessage(error, 'Hasil ujian belum tersedia atau gagal dimuat.') ??
            'Hasil gagal dimuat.'
          }
        />
        <Button component={RouterLink} to="/exams" startIcon={<ArrowBackOutlinedIcon />} sx={{ mt: 2 }}>
          Kembali ke Daftar Ujian
        </Button>
      </Box>
    );
  }

  const { attempt, score, items } = data;
  const percentage = Math.min(100, Math.max(0, Number(score.percentage) || 0));

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8f9ff', py: 4, px: { xs: 2, md: 4 } }}>
      <Box sx={{ maxWidth: 960, mx: 'auto' }}>
        <PageHeader
          title={`Hasil Ujian • Attempt #${attempt.id}`}
          description="Ringkasan skor akhir dan pembahasan dari snapshot soal resmi."
        />

        <Paper sx={{ p: 3, mt: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(15,23,42,.06)' }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            sx={{
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', md: 'center' },
            }}
          >
            <Box>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
                <Chip
                  label={attempt.status === 'EXPIRED' ? 'Waktu Habis (Auto-Submit)' : 'Submitted'}
                  color={attempt.status === 'EXPIRED' ? 'warning' : 'success'}
                  size="small"
                />
                <Chip label={score.calculation_version} size="small" variant="outlined" />
              </Stack>
              <Typography variant="h4" sx={{ fontWeight: 900, color: '#0037b0' }}>
                {score.total_score} / {score.max_score}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Persentase nilai akhir: <strong>{Number(score.percentage).toFixed(2)}%</strong>
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.5}>
              <Button
                component={RouterLink}
                to="/exams"
                variant="outlined"
                startIcon={<ArrowBackOutlinedIcon />}
              >
                Daftar Ujian
              </Button>
              <Button component={RouterLink} to="/app" variant="contained">
                Ke Beranda
              </Button>
            </Stack>
          </Stack>

          <LinearProgress
            variant="determinate"
            value={percentage}
            sx={{ mt: 2.5, height: 10, borderRadius: 99, bgcolor: '#e5eeff' }}
          />
        </Paper>

        <Stack spacing={2} sx={{ mt: 3 }}>
          {items.map((item) => {
            const statusChip =
              item.is_correct === true ? (
                <Chip
                  size="small"
                  color="success"
                  icon={<CheckCircleOutlinedIcon />}
                  label={`Benar (+${item.score})`}
                />
              ) : item.is_correct === false ? (
                <Chip
                  size="small"
                  color="error"
                  icon={<CancelOutlinedIcon />}
                  label={`Salah (${item.score})`}
                />
              ) : (
                <Chip
                  size="small"
                  color="warning"
                  icon={<HourglassTopOutlinedIcon />}
                  label="Menunggu Penilaian Manual"
                />
              );

            return (
              <Card
                key={item.item_id}
                sx={{ p: 2.5, borderRadius: 3, boxShadow: '0 2px 12px rgba(15,23,42,.05)' }}
              >
                <Stack
                  direction="row"
                  sx={{
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 1,
                    mb: 1.5,
                  }}
                >
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <Chip
                      size="small"
                      label={`Soal #${item.question_order}`}
                      sx={{ bgcolor: '#0037b0', color: '#fff', fontWeight: 700 }}
                    />
                    <Chip size="small" label={item.question_type} variant="outlined" />
                    <Typography variant="caption" color="text.secondary">
                      Bobot: {item.weight}
                    </Typography>
                  </Stack>
                  {statusChip}
                </Stack>

                <Typography sx={{ whiteSpace: 'pre-line', lineHeight: 1.65, mb: 1.5 }}>
                  {item.question_text}
                </Typography>

                {item.answer_text && (
                  <Alert severity="info" sx={{ mb: 1.5 }}>
                    <strong>Jawaban Anda:</strong> {item.answer_text}
                  </Alert>
                )}

                {item.grading_notes && (
                  <Alert severity="warning" sx={{ mb: 1.5 }}>
                    <strong>Catatan Penilai:</strong> {item.grading_notes}
                  </Alert>
                )}

                {item.explanation && (
                  <>
                    <Divider sx={{ my: 1.5 }} />
                    <Typography variant="body2" color="text.secondary">
                      <strong>Pembahasan:</strong> {item.explanation}
                    </Typography>
                  </>
                )}
              </Card>
            );
          })}
        </Stack>
      </Box>
    </Box>
  );
}
