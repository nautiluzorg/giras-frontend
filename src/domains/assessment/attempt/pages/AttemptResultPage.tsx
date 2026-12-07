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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import HourglassTopOutlinedIcon from '@mui/icons-material/HourglassTopOutlined';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import MathText from '@/components/ui/MathText';
import PageHeader from '@/components/ui/PageHeader';
import { getApiErrorMessage } from '@/core/api/apiError';
import { getExamLeaderboard } from '@/domains/assessment/exam/api/examApi';

import { useAttemptResult } from '../hooks/useAttemptResult';

export default function AttemptResultPage() {
  const { attemptId } = useParams();
  const attemptIdNumber = Number(attemptId);

  const { data, isLoading, isError, error } = useAttemptResult(attemptIdNumber);
  const examId = data?.attempt.exam ?? 0;

  const leaderboardQuery = useQuery({
    queryKey: ['exam-leaderboard', examId],
    queryFn: () => getExamLeaderboard(examId),
    enabled: Boolean(examId),
  });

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

  const { attempt, score, section_scores, items } = data;
  const percentage = Math.min(100, Math.max(0, Number(score.percentage) || 0));

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8f9ff', py: 4, px: { xs: 2, md: 4 } }}>
      <Box sx={{ maxWidth: 980, mx: 'auto' }}>
        <PageHeader
          title={`Hasil Ujian • Attempt #${attempt.id}`}
          description="Ringkasan skor akhir, status ambang batas per subtest, dan pembahasan resmi."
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
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                <Chip
                  label={attempt.status === 'EXPIRED' ? 'Waktu Habis (Auto-Submit)' : 'Submitted'}
                  color={attempt.status === 'EXPIRED' ? 'warning' : 'success'}
                  size="small"
                />
                {score.is_passed === true && (
                  <Chip
                    label="LULUS PASSING GRADE"
                    color="success"
                    size="small"
                    icon={<EmojiEventsOutlinedIcon />}
                    sx={{ fontWeight: 800 }}
                  />
                )}
                {score.is_passed === false && (
                  <Chip
                    label="BELUM LULUS PASSING GRADE"
                    color="error"
                    size="small"
                    sx={{ fontWeight: 800 }}
                  />
                )}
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
                to="/attempts/history"
                variant="outlined"
              >
                Riwayat Skor
              </Button>
              <Button
                component={RouterLink}
                to="/exams"
                variant="contained"
              >
                Daftar Ujian
              </Button>
            </Stack>
          </Stack>

          <LinearProgress
            variant="determinate"
            value={percentage}
            sx={{ mt: 2.5, height: 10, borderRadius: 99, bgcolor: '#e5eeff' }}
          />
        </Paper>

        {section_scores && section_scores.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
              Rapor Skor Per Subtest
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
                gap: 2,
              }}
            >
              {section_scores.map((sec) => {
                const secPct = Math.min(100, Math.max(0, Number(sec.percentage) || 0));
                return (
                  <Card
                    key={sec.section}
                    sx={{ p: 2.25, borderRadius: 3, boxShadow: '0 2px 12px rgba(15,23,42,.05)' }}
                  >
                    <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Chip
                        size="small"
                        label={sec.section_code}
                        sx={{ bgcolor: '#0037b0', color: '#fff', fontWeight: 800 }}
                      />
                      {sec.is_passed === true && <Chip size="small" color="success" label="Lulus" />}
                      {sec.is_passed === false && <Chip size="small" color="error" label="Belum Lulus" />}
                    </Stack>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {sec.section_name}
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 900, mt: 0.75, color: '#0b1c30' }}>
                      {sec.total_score} <Typography component="span" variant="body2" color="text.secondary">/ {sec.max_score}</Typography>
                    </Typography>
                    {sec.passing_score !== null && (
                      <Typography variant="caption" color="text.secondary">
                        Ambang batas (Passing Grade): <strong>{sec.passing_score}</strong>
                      </Typography>
                    )}
                    <LinearProgress
                      variant="determinate"
                      value={secPct}
                      color={sec.is_passed === false ? 'error' : 'primary'}
                      sx={{ mt: 1.25, height: 7, borderRadius: 99, bgcolor: '#e5eeff' }}
                    />
                  </Card>
                );
              })}
            </Box>
          </Box>
        )}

        <Stack spacing={2} sx={{ mt: 3 }}>
          {items.map((item) => {
            const statusChip =
              item.is_correct === true ? (
                <Chip
                  size="small"
                  color="success"
                  icon={<CheckCircleOutlinedIcon />}
                  label={`Skor Maks (+${item.score})`}
                />
              ) : item.is_correct === false ? (
                <Chip
                  size="small"
                  color={Number(item.score) > 0 ? 'warning' : 'error'}
                  icon={<CancelOutlinedIcon />}
                  label={Number(item.score) > 0 ? `Poin (+${item.score})` : `Salah (${item.score})`}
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
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                    <Chip
                      size="small"
                      label={`Soal #${item.question_order}`}
                      sx={{ bgcolor: '#0037b0', color: '#fff', fontWeight: 700 }}
                    />
                    {item.section_code && (
                      <Chip size="small" label={item.section_code} color="primary" variant="outlined" />
                    )}
                    <Chip size="small" label={item.question_type} variant="outlined" />
                    <Typography variant="caption" color="text.secondary">
                      Bobot: {item.weight}
                    </Typography>
                  </Stack>
                  {statusChip}
                </Stack>

                <MathText text={item.question_text} sx={{ lineHeight: 1.65, mb: 1.5 }} />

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
                    <Box sx={{ color: 'text.secondary', fontSize: '0.875rem', lineHeight: 1.65 }}>
                      <Typography component="span" variant="body2" sx={{ fontWeight: 700, mr: 0.5 }}>
                        Pembahasan:
                      </Typography>
                      <MathText text={item.explanation} component="span" />
                    </Box>
                  </>
                )}
              </Card>
            );
          })}
        </Stack>

        {leaderboardQuery.data && leaderboardQuery.data.length > 0 && (
          <Card sx={{ p: 3, mt: 3, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
              Peringkat Nasional / Tryout Ini
            </Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Peringkat</TableCell>
                  <TableCell>Peserta</TableCell>
                  <TableCell align="right">Skor</TableCell>
                  <TableCell align="right">Persentase</TableCell>
                  <TableCell align="center">Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leaderboardQuery.data.slice(0, 10).map((entry) => (
                  <TableRow key={entry.attempt_id} selected={entry.attempt_id === attempt.id}>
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
                        '-'
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </Box>
    </Box>
  );
}
