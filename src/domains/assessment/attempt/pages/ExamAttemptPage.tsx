import { useEffect, useMemo, useState } from 'react';

import {
  Alert,
  Avatar,
  Box,
  Button,
  ButtonBase,
  Card,
  Checkbox,
  Chip,
  FormControl,
  FormControlLabel,
  IconButton,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Snackbar,
  Typography,
  type SelectChangeEvent,
} from '@mui/material';

import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CloudDoneOutlinedIcon from '@mui/icons-material/CloudDoneOutlined';
import FormatSizeOutlinedIcon from '@mui/icons-material/FormatSizeOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VolumeUpOutlinedIcon from '@mui/icons-material/VolumeUpOutlined';

import { useParams } from 'react-router-dom';

import { useExam } from '../../exam/hooks/useExam';
import { useQuestions } from '../../question/hooks/useQuestions';
import ExamQuestionNavigator from '../components/ExamQuestionNavigator';
import ExamTimer from '../components/ExamTimer';
import { useAttempt } from '../hooks/useAttempt';
import { useAttemptStore } from '../stores/attemptStore';

type FontScale = 'sm' | 'md' | 'lg';

const fontScaleValues: Record<FontScale, { question: string; option: string }> = {
  sm: { question: '0.95rem', option: '0.8rem' },
  md: { question: '1rem', option: '0.9rem' },
  lg: { question: '1.15rem', option: '1rem' },
};

export default function ExamAttemptPage() {
  const { attemptId } = useParams();
  const attemptIdNumber = Number(attemptId);
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [audioGuideOpen, setAudioGuideOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);

  const {
    data: attempt,
    isLoading: isAttemptLoading,
    isError: isAttemptError,
  } = useAttempt(attemptIdNumber);

  const examId = attempt?.exam ?? 0;
  const {
    data: exam,
    isLoading: isExamLoading,
    isError: isExamError,
  } = useExam(examId);
  const {
    data: questions,
    isLoading: isQuestionsLoading,
    isError: isQuestionsError,
  } = useQuestions(examId);

  const currentPage = useAttemptStore((state) => state.currentPage);
  const questionsPerPage = useAttemptStore((state) => state.questionsPerPage);
  const answers = useAttemptStore((state) => state.answers);
  const markedForReview = useAttemptStore((state) => state.markedForReview);
  const setCurrentPage = useAttemptStore((state) => state.setCurrentPage);
  const setAnswer = useAttemptStore((state) => state.setAnswer);
  const toggleMarkForReview = useAttemptStore((state) => state.toggleMarkForReview);
  const resetAttempt = useAttemptStore((state) => state.resetAttempt);

  useEffect(() => {
    if (attempt?.id) resetAttempt();
  }, [attempt?.id, resetAttempt]);

  const totalQuestions = questions?.length ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalQuestions / questionsPerPage));
  const currentQuestions = useMemo(() => {
    const startIndex = currentPage * questionsPerPage;
    return questions?.slice(startIndex, startIndex + questionsPerPage) ?? [];
  }, [currentPage, questions, questionsPerPage]);

  const answeredCount = questions?.filter((question) => answers[question.id] !== undefined).length ?? 0;
  const markedCount = questions?.filter((question) => markedForReview[question.id] === true).length ?? 0;
  const unansweredCount = totalQuestions - answeredCount;
  const progress = totalQuestions ? Math.round((answeredCount / totalQuestions) * 100) : 0;
  const scale = fontScaleValues[fontScale];

  const handlePageSelect = (event: SelectChangeEvent<number>) => {
    setCurrentPage(Number(event.target.value));
  };

  if (isAttemptLoading || isExamLoading || isQuestionsLoading) {
    return <FullPageState message="Memuat ruang ujian..." />;
  }

  if (isAttemptError || isExamError || isQuestionsError || !attempt || !exam) {
    return <FullPageState message="Ruang ujian gagal dimuat. Silakan coba lagi." error />;
  }

  if (!questions || questions.length === 0) {
    return <FullPageState message="Belum ada soal untuk ujian ini." />;
  }

  const participantLabel = attempt.participant_id
    ? `Peserta #${attempt.participant_id}`
    : 'Peserta tryout';

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8f9ff', color: '#0b1c30' }}>
      <Box
        component="header"
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1200,
          bgcolor: 'rgba(248,249,255,0.96)',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
        }}
      >
        <Box
          sx={{
            minHeight: 80,
            px: { xs: 1.5, md: 3 },
            py: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: 2,
                bgcolor: '#0037b0',
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <VerifiedOutlinedIcon />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Typography
                  noWrap
                  sx={{ maxWidth: { xs: 170, sm: 360, md: 560 }, fontWeight: 800, fontSize: { xs: '0.8rem', sm: '0.95rem' } }}
                >
                  {exam.title}
                </Typography>
                <Chip
                  size="small"
                  label="Sesi aktif"
                  sx={{ bgcolor: '#dce9ff', color: '#0037b0', fontWeight: 700, display: { xs: 'none', sm: 'inline-flex' } }}
                />
              </Box>
              <Typography noWrap variant="caption" color="text.secondary">
                <strong>Tryout:</strong> {totalQuestions} soal&nbsp;&nbsp;•&nbsp;&nbsp;<strong>{participantLabel}</strong>
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1.5 }, flexShrink: 0 }}>
            <Button
              variant="contained"
              size="small"
              startIcon={<SupportAgentOutlinedIcon />}
              sx={{ display: { xs: 'none', lg: 'inline-flex' }, bgcolor: '#9a4200', '&:hover': { bgcolor: '#753000' } }}
              onClick={() => setNoticeOpen(true)}
            >
              Bantuan Pengawas
            </Button>
            <ExamTimer startedAt={attempt.started_at} durationMinutes={exam.duration} />
            <Avatar sx={{ width: 32, height: 32, bgcolor: '#0037b0' }}>
              <PersonOutlineOutlinedIcon sx={{ fontSize: 19 }} />
            </Avatar>
          </Box>
        </Box>
      </Box>

      <Box component="main" sx={{ pt: '80px', minHeight: '100vh' }}>
        <Box
          sx={{
            px: { xs: 1.5, md: 3 },
            py: 0.75,
            bgcolor: '#dce9ff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <ShieldOutlinedIcon sx={{ fontSize: 18, color: '#0037b0' }} />
            <Typography variant="caption" sx={{ fontWeight: 600 }}>
              Sesi ujian terverifikasi. Jawaban tersimpan selama tab ini tetap aktif.
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">
            Mode aman aktif • Sinkronisasi backend mengikuti implementasi API
          </Typography>
        </Box>

        <Box sx={{ width: '100%', px: { xs: 0.75, md: 1 }, py: 1.5 }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 2fr) minmax(320px, 1fr)' },
              gap: 2,
              alignItems: 'start',
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <Paper
                sx={{
                  p: 2,
                  borderRadius: 3,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  flexWrap: 'wrap',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, px: 1, py: 0.75, borderRadius: 2, bgcolor: '#eff4ff' }}>
                    <FormatSizeOutlinedIcon sx={{ color: '#0037b0', fontSize: 19 }} />
                    <Typography variant="caption" color="text.secondary">Ukuran font</Typography>
                    {(['sm', 'md', 'lg'] as FontScale[]).map((item) => (
                      <ButtonBase
                        key={item}
                        onClick={() => setFontScale(item)}
                        sx={{ width: 28, height: 28, borderRadius: 1, bgcolor: fontScale === item ? '#0037b0' : 'transparent', color: fontScale === item ? '#fff' : 'text.primary', fontWeight: 800 }}
                      >
                        {item === 'sm' ? 'A-' : item === 'lg' ? 'A+' : 'A'}
                      </ButtonBase>
                    ))}
                  </Box>
                  <Chip icon={<MenuBookOutlinedIcon />} label={`${questionsPerPage} soal per halaman`} sx={{ display: { xs: 'none', sm: 'inline-flex' }, bgcolor: '#eff4ff' }} />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip icon={<VisibilityOutlinedIcon />} label={`Halaman ${currentPage + 1} / ${totalPages} • Soal ${currentPage * questionsPerPage + 1} - ${Math.min((currentPage + 1) * questionsPerPage, totalQuestions)}`} sx={{ bgcolor: '#dce1ff', color: '#0037b0', fontWeight: 700 }} />
                  <IconButton onClick={() => setAudioGuideOpen((open) => !open)} color={audioGuideOpen ? 'primary' : 'default'} aria-label="Bantuan audio">
                    <VolumeUpOutlinedIcon />
                  </IconButton>
                </Box>
              </Paper>

              {currentQuestions.map((question) => {
                const isMarked = markedForReview[question.id] === true;
                const selectedAnswer = answers[question.id];

                return (
                  <Card key={question.id} sx={{ p: { xs: 1.5, sm: 2.5 }, borderRadius: 3, boxShadow: '0 2px 12px rgba(15,23,42,.05)' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap', mb: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Box sx={{ width: 32, height: 32, borderRadius: 1.5, bgcolor: '#0037b0', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800 }}>
                          {String(question.order).padStart(2, '0')}
                        </Box>
                        <Chip size="small" label="Soal Tryout" sx={{ bgcolor: '#dae2fd', color: '#3f465c', fontWeight: 700 }} />
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FormControlLabel
                          control={<Checkbox checked={isMarked} onChange={() => toggleMarkForReview(question.id)} size="small" />}
                          label={<Typography variant="caption" sx={{ color: '#753000', fontWeight: 800 }}>Ragu-ragu</Typography>}
                          sx={{ m: 0, px: 1, borderRadius: 1.5, bgcolor: isMarked ? '#ffdbca' : '#f8f9ff' }}
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.5 }}>
                          <CloudDoneOutlinedIcon sx={{ fontSize: 16, color: selectedAnswer ? '#0037b0' : '#747686' }} />
                          {selectedAnswer ? 'Tersimpan di sesi' : 'Belum dijawab'}
                        </Typography>
                      </Box>
                    </Box>

                    <Typography sx={{ fontSize: scale.question, lineHeight: 1.7, whiteSpace: 'pre-line', mb: 2 }}>
                      {question.question_text}
                    </Typography>

                    <RadioGroup
                      value={selectedAnswer === undefined ? '' : String(selectedAnswer)}
                      onChange={(event) => setAnswer(question.id, Number(event.target.value))}
                      sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}
                    >
                      {question.options.map((option) => {
                        const isSelected = selectedAnswer === option.id;
                        return (
                          <FormControlLabel
                            key={option.id}
                            value={String(option.id)}
                            control={<Radio sx={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} />}
                            label={
                              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, width: '100%' }}>
                                <Box sx={{ width: 28, height: 28, borderRadius: 1.5, flexShrink: 0, display: 'grid', placeItems: 'center', bgcolor: isSelected ? '#0037b0' : '#e5eeff', color: isSelected ? '#fff' : '#0b1c30', fontWeight: 800 }}>
                                  {optionLetter(option.order)}
                                </Box>
                                <Typography sx={{ flex: 1, fontSize: scale.option, lineHeight: 1.5, pt: 0.25, fontWeight: isSelected ? 600 : 400 }}>
                                  {option.option_text}
                                </Typography>
                                {isSelected && <CheckCircleOutlinedIcon sx={{ color: '#0037b0', mt: 0.25, flexShrink: 0 }} />}
                              </Box>
                            }
                            sx={{ m: 0, width: '100%', alignItems: 'stretch', px: 1.5, py: 1.25, borderRadius: 2, bgcolor: isSelected ? 'rgba(220,225,255,.55)' : '#fff', border: '1px solid', borderColor: isSelected ? '#0037b0' : '#e5eeff', '&:hover': { bgcolor: '#eff4ff' } }}
                          />
                        );
                      })}
                    </RadioGroup>
                  </Card>
                );
              })}

              <Paper component="footer" sx={{ p: 2, borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, flexWrap: 'wrap' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: { xs: '100%', sm: 'auto' } }}>
                  <Button fullWidth={false} disabled={currentPage === 0} startIcon={<ArrowBackOutlinedIcon />} onClick={() => setCurrentPage(currentPage - 1)} sx={{ flex: { xs: 1, sm: 'initial' } }}>
                    Sebelumnya
                  </Button>
                  <FormControl size="small" sx={{ minWidth: { xs: 150, sm: 210 } }}>
                    <Select value={currentPage} onChange={handlePageSelect}>
                      {Array.from({ length: totalPages }, (_, index) => (
                        <MenuItem key={index} value={index}>
                          Halaman {index + 1} ({index * questionsPerPage + 1} - {Math.min((index + 1) * questionsPerPage, totalQuestions)})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Button variant="contained" endIcon={<ArrowForwardOutlinedIcon />} disabled={currentPage >= totalPages - 1} onClick={() => setCurrentPage(currentPage + 1)} sx={{ flex: { xs: 1, sm: 'initial' } }}>
                    Berikutnya
                  </Button>
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#0037b0' }} />
                  Jawaban tersimpan di sesi browser
                </Typography>
              </Paper>
            </Box>

            <Box component="aside" sx={{ display: 'flex', flexDirection: 'column', gap: 2, position: { lg: 'sticky' }, top: { lg: 96 } }}>
              <ExamQuestionNavigator
                questions={questions.map((question) => ({ id: question.id, order: question.order }))}
                onSubmit={() => setNoticeOpen(true)}
              />

              <Paper sx={{ p: 2, borderRadius: 3, boxShadow: '0 2px 12px rgba(15,23,42,.06)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>Progres pengerjaan</Typography>
                  <Typography variant="subtitle2" sx={{ color: '#0037b0', fontWeight: 800 }}>{progress}%</Typography>
                </Box>
                <Box sx={{ height: 10, bgcolor: '#eff4ff', borderRadius: 10, overflow: 'hidden' }}>
                  <Box sx={{ width: `${progress}%`, height: '100%', bgcolor: '#0037b0', borderRadius: 10, transition: 'width .3s ease' }} />
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mt: 1.5 }}>
                  <ProgressStat label="Terjawab" value={answeredCount} />
                  <ProgressStat label="Ragu-ragu" value={markedCount} />
                  <ProgressStat label="Kosong" value={unansweredCount} />
                </Box>
              </Paper>

              <Paper sx={{ p: 2, borderRadius: 3, bgcolor: '#213145', color: '#eaf1ff' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LockOutlinedIcon sx={{ fontSize: 18, color: '#b7c4ff' }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>Status sesi</Typography>
                  </Box>
                  <Chip size="small" label="Aman" sx={{ bgcolor: 'rgba(220,225,255,.16)', color: '#b7c4ff' }} />
                </Box>
                <Typography variant="body2" sx={{ color: 'rgba(234,241,255,.78)', lineHeight: 1.6 }}>
                  Ruang ujian aktif pada browser ini. Fitur kamera dan proctoring belum terhubung dengan backend.
                </Typography>
              </Paper>

              <Alert severity="info" icon={<InfoOutlinedIcon />} sx={{ borderRadius: 3 }}>
                Pastikan seluruh jawaban sudah diperiksa sebelum mengakhiri ujian.
              </Alert>
            </Box>
          </Box>
        </Box>
      </Box>

      <Snackbar open={audioGuideOpen || noticeOpen} autoHideDuration={3500} onClose={() => { setAudioGuideOpen(false); setNoticeOpen(false); }}>
        <Alert severity="info" onClose={() => { setAudioGuideOpen(false); setNoticeOpen(false); }}>
          {audioGuideOpen ? 'Panduan audio siap diaktifkan setelah integrasi Web Speech API.' : 'UI konfirmasi siap. Endpoint submit belum tersedia di kontrak API saat ini.'}
        </Alert>
      </Snackbar>
    </Box>
  );
}

function optionLetter(order: number) {
  return order >= 1 && order <= 26 ? String.fromCharCode(64 + order) : order;
}

function ProgressStat({ label, value }: { label: string; value: number }) {
  return (
    <Box sx={{ p: 1, bgcolor: '#eff4ff', borderRadius: 1.5 }}>
      <Typography variant="caption" color="text.secondary" noWrap>{label}</Typography>
      <Typography sx={{ fontWeight: 800 }}>{value}</Typography>
    </Box>
  );
}

function FullPageState({ message, error = false }: { message: string; error?: boolean }) {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: '#f8f9ff', p: 3 }}>
      <Alert severity={error ? 'error' : 'info'} sx={{ maxWidth: 520, borderRadius: 3 }}>
        {message}
      </Alert>
    </Box>
  );
}
