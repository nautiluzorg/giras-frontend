import { useState } from 'react';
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
  Divider,
  FormControl,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import HourglassTopOutlinedIcon from '@mui/icons-material/HourglassTopOutlined';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import MathText from '@/components/ui/MathText';
import PageHeader from '@/components/ui/PageHeader';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useAuthStore } from '@/core/auth/authStore';
import { getExamLeaderboard } from '@/domains/assessment/exam/api/examApi';

import { reportQuestionIssue } from '../api/attemptApi';
import DimensionProfileCard from '../components/DimensionProfileCard';
import { useAttemptResult } from '../hooks/useAttemptResult';
import type { AttemptResultItem, QuestionIssueType } from '../types/attempt.types';

const ISSUE_TYPE_OPTIONS: { value: QuestionIssueType; label: string }[] = [
  { value: 'WRONG_KEY', label: 'Kunci Jawaban Bermasalah' },
  { value: 'TYPO', label: 'Typo / Salah Ketik' },
  { value: 'AMBIGUOUS', label: 'Soal / Opsi Ambigu' },
  { value: 'EXPLANATION_ERROR', label: 'Pembahasan Kurang Tepat' },
  { value: 'MEDIA_BROKEN', label: 'Gambar / Media Tidak Muncul' },
  { value: 'SOURCE_COPYRIGHT', label: 'Sumber / Hak Cipta' },
  { value: 'OTHER', label: 'Lainnya' },
];

export default function AttemptResultPage() {
  const { attemptId } = useParams();
  const attemptIdNumber = Number(attemptId);
  const user = useAuthStore((state) => state.user);

  const [reportTarget, setReportTarget] = useState<AttemptResultItem | null>(null);
  const [issueType, setIssueType] = useState<QuestionIssueType>('WRONG_KEY');
  const [issueDescription, setIssueDescription] = useState('');
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportedItemIds, setReportedItemIds] = useState<Record<number, boolean>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const { data, isLoading, isError, error } = useAttemptResult(attemptIdNumber);
  const examId = data?.attempt.exam ?? 0;

  const reportIssueMutation = useMutation({
    mutationFn: reportQuestionIssue,
    onSuccess: (_res, variables) => {
      setReportedItemIds((prev) => ({ ...prev, [variables.assessment_item_id]: true }));
      setReportTarget(null);
      setIssueDescription('');
      setReportError(null);
      setToastMessage('Laporan soal bermasalah berhasil dikirim ke tim reviewer.');
    },
    onError: (err) => {
      setReportError(
        getApiErrorMessage(err, 'Gagal mengirim laporan soal bermasalah.') ??
          'Gagal mengirim laporan.',
      );
    },
  });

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

  const {
    attempt,
    score,
    section_scores,
    subject_diagnostics = [],
    topic_diagnostics = [],
    competency_diagnostics = [],
    items,
  } = data;
  const hasGranularDiagnostics =
    topic_diagnostics.length > 0 ||
    competency_diagnostics.length > 0 ||
    subject_diagnostics.length > 0;
  const percentage = Math.min(100, Math.max(0, Number(score.percentage) || 0));
  const participantDisplayName = user?.profile?.full_name?.trim() || user?.username || 'Peserta GIRAS';
  const participantInstitution = user?.profile?.institution_name?.trim() || '';
  const participantRegion = [user?.profile?.city, user?.profile?.province].filter(Boolean).join(', ');

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#f8f9ff',
        py: 4,
        px: { xs: 2, md: 4 },
        '@media print': {
          bgcolor: '#fff',
          py: 0,
          px: 0,
        },
      }}
    >
      <Box sx={{ maxWidth: 980, mx: 'auto' }}>
        {/* Print / PDF Simulation Report Header */}
        <Paper
          elevation={0}
          sx={{
            display: 'none',
            '@media print': {
              display: 'block',
              p: 3,
              mb: 2.5,
              border: '2px solid #0037b0',
              borderRadius: 2,
            },
          }}
        >
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
              <VerifiedOutlinedIcon sx={{ color: '#0037b0', fontSize: 28 }} />
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 900, color: '#0037b0', lineHeight: 1.1 }}>
                  GIRAS ASSESSMENT SUITE
                </Typography>
                <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: '.08em' }}>
                  RINGKASAN HASIL SIMULASI &amp; EVALUASI TRYOUT DIGITAL
                </Typography>
              </Box>
            </Stack>
            <Typography variant="caption" color="text.secondary">
              Dicetak: {new Date().toLocaleString('id-ID')}
            </Typography>
          </Stack>
          <Divider sx={{ my: 1.5 }} />
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1 }}>
            <Typography variant="body2">
              <strong>Nama Peserta:</strong> {participantDisplayName}
            </Typography>
            <Typography variant="body2">
              <strong>No. Attempt:</strong> #{attempt.id} (Exam #{attempt.exam})
            </Typography>
            {participantInstitution && (
              <Typography variant="body2">
                <strong>Sekolah / Instansi:</strong> {participantInstitution}
              </Typography>
            )}
            {participantRegion && (
              <Typography variant="body2">
                <strong>Domisili:</strong> {participantRegion}
              </Typography>
            )}
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
            Catatan: Dokumen ini adalah ringkasan hasil simulasi persiapan/latihan independen GIRAS,
            bukan sertifikat resmi instansi dan bukan jaminan kelulusan.
          </Typography>
        </Paper>

        <Box sx={{ '@media print': { display: 'none' } }}>
          <PageHeader
            title={`Hasil Simulasi • Attempt #${attempt.id}`}
            description="Ringkasan skor akhir, status ambang batas per subtest, dan pembahasan latihan."
          />
          <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
            Hasil ini bersifat simulasi persiapan dan evaluasi belajar di platform GIRAS; bukan
            ujian resmi, bukan sertifikasi resmi, dan bukan jaminan kelulusan.
          </Alert>
        </Box>

        <Paper
          sx={{
            p: 3,
            mt: 3,
            borderRadius: 3,
            boxShadow: '0 4px 20px rgba(15,23,42,.06)',
            '@media print': { mt: 0, boxShadow: 'none', border: '1px solid #cbd5e1' },
          }}
        >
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
                  label={attempt.status === 'EXPIRED' ? 'Waktu Habis (Auto-Submit)' : 'Terkumpul'}
                  color={attempt.status === 'EXPIRED' ? 'warning' : 'success'}
                  size="small"
                />
                {score.is_passed === true && (
                  <Chip
                    label="MEMENUHI AMBANG BATAS SIMULASI"
                    color="success"
                    size="small"
                    icon={<EmojiEventsOutlinedIcon />}
                    sx={{ fontWeight: 800 }}
                  />
                )}
                {score.is_passed === false && (
                  <Chip
                    label="BELUM MEMENUHI AMBANG BATAS"
                    color="error"
                    size="small"
                    sx={{ fontWeight: 800 }}
                  />
                )}
              </Stack>
              <Typography variant="h4" sx={{ fontWeight: 900, color: '#0037b0' }}>
                {score.total_score} / {score.max_score}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Persentase nilai akhir: <strong>{Number(score.percentage).toFixed(2)}%</strong>
              </Typography>
              {score.scaled_score != null && (
                <Chip
                  size="small"
                  color="primary"
                  variant="outlined"
                  label={`${score.scaled_score_label || 'Skor Skala'}: ${Number(score.scaled_score).toFixed(score.scaled_score.endsWith('.000') ? 0 : 2)}`}
                  sx={{ mt: 1, fontWeight: 800 }}
                />
              )}
            </Box>

            <Stack
              direction="row"
              spacing={1.25}
              sx={{ flexWrap: 'wrap', gap: 1, '@media print': { display: 'none' } }}
            >
              <Button
                variant="outlined"
                color="secondary"
                startIcon={<PrintOutlinedIcon />}
                onClick={() => window.print()}
              >
                Cetak Rapor / PDF
              </Button>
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

        {data.dimension_profile && <DimensionProfileCard profile={data.dimension_profile} />}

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

        {hasGranularDiagnostics && (
          <Card sx={{ p: 3, mt: 3, borderRadius: 3, boxShadow: '0 2px 12px rgba(15,23,42,.05)' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 0.5 }}>
              Diagnostik Per Topik &amp; Kompetensi
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Diurutkan dari persentase penguasaan terendah untuk membantu menentukan prioritas latihan.
            </Typography>

            {topic_diagnostics.length > 0 && (
              <Box sx={{ mb: competency_diagnostics.length > 0 || subject_diagnostics.length > 0 ? 2.5 : 0 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1, color: '#0b1c30' }}>
                  Penguasaan Per Topik
                </Typography>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                    gap: 1.5,
                  }}
                >
                  {topic_diagnostics.map((topic) => {
                    const pct = Math.min(100, Math.max(0, Number(topic.percentage) || 0));
                    const needsFocus = pct < 70;
                    return (
                      <Box
                        key={`topic-${topic.topic_id}`}
                        sx={{
                          p: 1.75,
                          borderRadius: 2.5,
                          bgcolor: needsFocus ? '#fff1f2' : '#f8faff',
                          border: '1px solid',
                          borderColor: needsFocus ? '#fecdd3' : '#dbeafe',
                        }}
                      >
                        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="body2" sx={{ fontWeight: 800 }}>
                              {topic.topic_name}
                            </Typography>
                            {topic.subject_name && (
                              <Typography variant="caption" color="text.secondary">
                                {topic.subject_name}
                              </Typography>
                            )}
                          </Box>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 900, color: needsFocus ? '#b91c1c' : '#0037b0', flexShrink: 0 }}
                          >
                            {pct.toFixed(1)}%
                          </Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={pct}
                          color={needsFocus ? 'error' : 'primary'}
                          sx={{ mt: 1, height: 6, borderRadius: 99, bgcolor: '#e2e8f0' }}
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                          Benar {topic.correct_items} / {topic.total_items} soal • Skor {topic.total_score} /{' '}
                          {topic.max_score}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>
              </Box>
            )}

            {competency_diagnostics.length > 0 && (
              <Box sx={{ mb: subject_diagnostics.length > 0 ? 2.5 : 0 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1, color: '#0b1c30' }}>
                  Penguasaan Per Kompetensi
                </Typography>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                  {competency_diagnostics.map((comp) => {
                    const pct = Math.min(100, Math.max(0, Number(comp.percentage) || 0));
                    return (
                      <Chip
                        key={`comp-${comp.competency_id}`}
                        size="small"
                        color={pct < 70 ? 'error' : 'primary'}
                        variant="outlined"
                        label={`${comp.competency_name}: ${pct.toFixed(0)}% (${comp.correct_items}/${comp.total_items})`}
                        sx={{ fontWeight: 700 }}
                      />
                    );
                  })}
                </Stack>
              </Box>
            )}

            {subject_diagnostics.length > 0 && (
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1, color: '#0b1c30' }}>
                  Ringkasan Per Mata Pelajaran / Bidang
                </Typography>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                  {subject_diagnostics.map((subj) => {
                    const pct = Math.min(100, Math.max(0, Number(subj.percentage) || 0));
                    return (
                      <Chip
                        key={`subj-${subj.subject_id}`}
                        size="small"
                        color={pct < 70 ? 'warning' : 'success'}
                        variant="outlined"
                        label={`${subj.subject_name}: ${pct.toFixed(0)}% (${subj.total_score}/${subj.max_score})`}
                        sx={{ fontWeight: 700 }}
                      />
                    );
                  })}
                </Stack>
              </Box>
            )}
          </Card>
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
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}>
                    <Chip
                      size="small"
                      label={`Soal #${item.question_order}`}
                      sx={{ bgcolor: '#0037b0', color: '#fff', fontWeight: 700 }}
                    />
                    {item.section_code && (
                      <Chip size="small" label={item.section_code} color="primary" variant="outlined" />
                    )}
                    {item.subject_name && (
                      <Chip size="small" label={item.subject_name} variant="outlined" />
                    )}
                    {item.topic_name && (
                      <Chip size="small" label={item.topic_name} color="secondary" variant="outlined" />
                    )}
                    {item.is_marked_for_review && (
                      <Chip size="small" label="Ragu-ragu" color="warning" variant="outlined" />
                    )}
                    <Chip
                      size="small"
                      label={
                        (
                          {
                            SINGLE_CHOICE: 'Pilihan Ganda',
                            MULTI_SELECT: 'Pilihan Ganda Kompleks',
                            TRUE_FALSE: 'Benar / Salah',
                            MATCHING: 'Menjodohkan',
                            SHORT_ANSWER: 'Isian Singkat',
                            NUMERICAL: 'Numerik',
                            ESSAY: 'Uraian',
                            CASE_STUDY: 'Studi Kasus',
                          } as Record<string, string>
                        )[item.question_type] ?? item.question_type
                      }
                      variant="outlined"
                    />
                    <Typography variant="caption" color="text.secondary">
                      Bobot: {item.weight}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                    {statusChip}
                    {reportedItemIds[item.item_id] ? (
                      <Chip
                        size="small"
                        color="info"
                        variant="outlined"
                        icon={<FlagOutlinedIcon />}
                        label="Dilaporkan"
                        sx={{ '@media print': { display: 'none' } }}
                      />
                    ) : (
                      <Button
                        size="small"
                        variant="text"
                        color="inherit"
                        startIcon={<FlagOutlinedIcon sx={{ fontSize: 16 }} />}
                        onClick={() => {
                          setReportTarget(item);
                          setIssueType('WRONG_KEY');
                          setIssueDescription('');
                          setReportError(null);
                        }}
                        sx={{
                          fontSize: '0.75rem',
                          color: 'text.secondary',
                          '@media print': { display: 'none' },
                        }}
                      >
                        Laporkan Soal
                      </Button>
                    )}
                  </Stack>
                </Stack>

                <MathText text={item.question_text} sx={{ lineHeight: 1.65, mb: 1.5 }} />

                {item.answer_text && (
                  <Alert severity="info" sx={{ mb: 1.5 }}>
                    <strong>Jawaban Anda:</strong> {item.answer_text}
                  </Alert>
                )}

                {item.question_type === 'MATCHING' &&
                  ((item.correct_matching_pairs && item.correct_matching_pairs.length > 0) ||
                    (item.matching_answers && Object.keys(item.matching_answers).length > 0)) && (
                    <Box
                      sx={{
                        mb: 1.5,
                        border: '1px solid #e2e8f0',
                        borderRadius: 2,
                        overflowX: 'auto',
                      }}
                    >
                      <Table size="small" sx={{ minWidth: 440 }}>
                        <TableHead>
                          <TableRow sx={{ bgcolor: '#f8fafc' }}>
                            <TableCell sx={{ fontWeight: 700 }}>Premis Kiri</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Jawaban Anda</TableCell>
                            {item.correct_matching_pairs &&
                              item.correct_matching_pairs.length > 0 && (
                                <TableCell sx={{ fontWeight: 700 }}>Kunci Pasangan</TableCell>
                              )}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {item.correct_matching_pairs && item.correct_matching_pairs.length > 0
                            ? item.correct_matching_pairs.map((pair) => {
                                const userAns =
                                  item.matching_answers?.[String(pair.option_id)] ?? '';
                                const isMatch =
                                  userAns.trim().toLowerCase() ===
                                  pair.match_target.trim().toLowerCase();
                                return (
                                  <TableRow key={pair.option_id}>
                                    <TableCell>
                                      <MathText text={pair.prompt} component="span" />
                                    </TableCell>
                                    <TableCell>
                                      <Chip
                                        size="small"
                                        label={userAns || 'Tidak dijawab'}
                                        color={
                                          !userAns ? 'default' : isMatch ? 'success' : 'error'
                                        }
                                        variant={userAns ? 'filled' : 'outlined'}
                                      />
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 700, color: 'success.dark' }}>
                                      {pair.match_target}
                                    </TableCell>
                                  </TableRow>
                                );
                              })
                            : Object.entries(item.matching_answers ?? {}).map(([optId, ans]) => (
                                <TableRow key={optId}>
                                  <TableCell>Pasangan #{optId}</TableCell>
                                  <TableCell>{ans || '-'}</TableCell>
                                </TableRow>
                              ))}
                        </TableBody>
                      </Table>
                    </Box>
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
            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small" sx={{ minWidth: 520 }}>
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
                          <Chip size="small" color="success" label="Memenuhi Batas" />
                        ) : entry.is_passed === false ? (
                          <Chip size="small" color="error" label="Belum Memenuhi" />
                        ) : (
                          '-'
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Card>
        )}
      </Box>

      <Dialog
        open={Boolean(reportTarget)}
        onClose={() => {
          if (!reportIssueMutation.isPending) {
            setReportTarget(null);
            setReportError(null);
          }
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          Laporkan Soal Bermasalah{reportTarget ? ` • Soal #${reportTarget.question_order}` : ''}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Temukan kesalahan penulisan, kunci jawaban, atau pembahasan? Laporan Anda akan ditinjau
              oleh tim reviewer GIRAS.
            </Typography>
            {reportError && <Alert severity="error">{reportError}</Alert>}
            <FormControl fullWidth size="small">
              <InputLabel id="report-issue-type-label">Kategori Masalah</InputLabel>
              <Select
                labelId="report-issue-type-label"
                label="Kategori Masalah"
                value={issueType}
                onChange={(event) => setIssueType(event.target.value as QuestionIssueType)}
                disabled={reportIssueMutation.isPending}
              >
                {ISSUE_TYPE_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              multiline
              minRows={3}
              required
              label="Penjelasan Singkat"
              placeholder="Jelaskan letak kesalahan soal, opsi, atau pembahasan (minimal 10 karakter)..."
              value={issueDescription}
              onChange={(event) => setIssueDescription(event.target.value)}
              disabled={reportIssueMutation.isPending}
              helperText={`${issueDescription.trim().length}/10 karakter minimum`}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setReportTarget(null);
              setReportError(null);
            }}
            disabled={reportIssueMutation.isPending}
          >
            Batal
          </Button>
          <Button
            variant="contained"
            disabled={
              !reportTarget ||
              issueDescription.trim().length < 10 ||
              reportIssueMutation.isPending
            }
            onClick={() => {
              if (!reportTarget) return;
              setReportError(null);
              reportIssueMutation.mutate({
                attempt_id: attempt.id,
                assessment_item_id: reportTarget.item_id,
                issue_type: issueType,
                description: issueDescription.trim(),
              });
            }}
          >
            {reportIssueMutation.isPending ? 'Mengirim...' : 'Kirim Laporan'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={4500}
        onClose={() => setToastMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled" onClose={() => setToastMessage(null)}>
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
