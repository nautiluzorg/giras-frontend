import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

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
  TextField,
  Typography,
  type SelectChangeEvent,
} from '@mui/material';

import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CloudDoneOutlinedIcon from '@mui/icons-material/CloudDoneOutlined';
import CloudSyncOutlinedIcon from '@mui/icons-material/CloudSyncOutlined';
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

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';

import { getApiErrorMessage } from '@/core/api/apiError';
import { useAuthStore } from '@/core/auth/authStore';

import { useExam } from '../../exam/hooks/useExam';
import { saveAttemptResponse, submitAttempt } from '../api/attemptApi';
import ExamQuestionNavigator from '../components/ExamQuestionNavigator';
import ExamTimer from '../components/ExamTimer';
import { useAttempt } from '../hooks/useAttempt';
import { useAttemptQuestions } from '../hooks/useAttemptQuestions';
import { hasAnswerValue, useAttemptStore } from '../stores/attemptStore';
import type { AttemptQuestionSnapshot, SaveAttemptResponsePayload } from '../types/attempt.types';

type FontScale = 'sm' | 'md' | 'lg';

const fontScaleValues: Record<FontScale, { question: string; option: string }> = {
  sm: { question: '0.95rem', option: '0.8rem' },
  md: { question: '1rem', option: '0.9rem' },
  lg: { question: '1.15rem', option: '1rem' },
};

const TEXT_QUESTION_TYPES = new Set(['ESSAY', 'SHORT_ANSWER', 'NUMERICAL']);

export default function ExamAttemptPage() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  const attemptIdNumber = Number(attemptId);
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [audioGuideOpen, setAudioGuideOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState<{
    severity: 'info' | 'error' | 'success';
    text: string;
  } | null>(null);
  const [savingItemIds, setSavingItemIds] = useState<Record<number, boolean>>({});
  const textTimersRef = useRef<Record<number, number>>({});
  const hydratedAttemptRef = useRef<number | null>(null);

  const {
    data: attempt,
    isLoading: isAttemptLoading,
    isError: isAttemptError,
    error: attemptError,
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
    error: questionsError,
  } = useAttemptQuestions(attemptIdNumber);

  const currentPage = useAttemptStore((state) => state.currentPage);
  const questionsPerPage = useAttemptStore((state) => state.questionsPerPage);
  const answers = useAttemptStore((state) => state.answers);
  const markedForReview = useAttemptStore((state) => state.markedForReview);
  const setCurrentPage = useAttemptStore((state) => state.setCurrentPage);
  const setAnswer = useAttemptStore((state) => state.setAnswer);
  const setMultiAnswer = useAttemptStore((state) => state.setMultiAnswer);
  const setTextAnswer = useAttemptStore((state) => state.setTextAnswer);
  const toggleMarkForReview = useAttemptStore((state) => state.toggleMarkForReview);
  const resetAttempt = useAttemptStore((state) => state.resetAttempt);
  const hydrateAnswers = useAttemptStore((state) => state.hydrateAnswers);

  // Redirect automatically if attempt is already SUBMITTED or EXPIRED
  useEffect(() => {
    if (attempt && attempt.status !== 'IN_PROGRESS') {
      navigate(`/attempts/${attempt.id}/result`, { replace: true });
    }
  }, [attempt, navigate]);

  // Reset store and hydrate saved responses from server snapshot
  useEffect(() => {
    if (attempt?.id && questions && hydratedAttemptRef.current !== attempt.id) {
      hydratedAttemptRef.current = attempt.id;
      resetAttempt();
      hydrateAnswers(questions);
    }
  }, [attempt?.id, hydrateAnswers, questions, resetAttempt]);

  // Cleanup pending debounce timers on unmount
  useEffect(() => {
    const timers = textTimersRef.current;
    return () => {
      Object.values(timers).forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  const saveMutation = useMutation({
    mutationFn: (payload: SaveAttemptResponsePayload) =>
      saveAttemptResponse(attemptIdNumber, payload),
    onMutate: (payload) => {
      setSavingItemIds((prev) => ({ ...prev, [payload.item_id]: true }));
    },
    onSettled: (_data, _error, payload) => {
      setSavingItemIds((prev) => {
        const next = { ...prev };
        delete next[payload.item_id];
        return next;
      });
    },
    onError: (err) => {
      setSnackbarMessage({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal menyimpan jawaban ke server.') ?? 'Gagal menyimpan.',
      });
      // If expired on server, refresh attempt to trigger redirect to result
      queryClient.invalidateQueries({ queryKey: ['attempt', attemptIdNumber] });
    },
  });

  const submitMutation = useMutation({
    mutationFn: () => submitAttempt(attemptIdNumber),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attempt', attemptIdNumber] });
      queryClient.invalidateQueries({ queryKey: ['attempt-result', attemptIdNumber] });
      navigate(`/attempts/${attemptIdNumber}/result`, { replace: true });
    },
    onError: (err) => {
      setSnackbarMessage({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal mengumpulkan ujian.') ?? 'Gagal submit ujian.',
      });
      queryClient.invalidateQueries({ queryKey: ['attempt', attemptIdNumber] });
    },
  });

  const handleSubmitExam = useCallback(() => {
    if (submitMutation.isPending) return;
    submitMutation.mutate();
  }, [submitMutation]);

  const handleSingleChoiceChange = (questionId: number, optionId: number) => {
    setAnswer(questionId, optionId);
    saveMutation.mutate({ item_id: questionId, selected_option_id: optionId });
  };

  const handleMultiChoiceToggle = (questionId: number, optionId: number) => {
    const current = answers[questionId]?.selectedOptionIds ?? [];
    const next = current.includes(optionId)
      ? current.filter((id) => id !== optionId)
      : [...current, optionId];
    setMultiAnswer(questionId, next);
    saveMutation.mutate({ item_id: questionId, selected_option_ids: next });
  };

  const handleTextChange = useCallback(
    (questionId: number, text: string) => {
      setTextAnswer(questionId, text);
      if (textTimersRef.current[questionId]) {
        window.clearTimeout(textTimersRef.current[questionId]);
      }
      textTimersRef.current[questionId] = window.setTimeout(() => {
        saveMutation.mutate({ item_id: questionId, answer_text: text });
      }, 600);
    },
    [saveMutation, setTextAnswer],
  );

  const totalQuestions = questions?.length ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalQuestions / questionsPerPage));
  const currentQuestions = useMemo(() => {
    const startIndex = currentPage * questionsPerPage;
    return questions?.slice(startIndex, startIndex + questionsPerPage) ?? [];
  }, [currentPage, questions, questionsPerPage]);

  const answeredCount =
    questions?.filter((question) => hasAnswerValue(answers[question.id])).length ?? 0;
  const markedCount =
    questions?.filter((question) => markedForReview[question.id] === true).length ?? 0;
  const unansweredCount = totalQuestions - answeredCount;
  const progress = totalQuestions ? Math.round((answeredCount / totalQuestions) * 100) : 0;
  const scale = fontScaleValues[fontScale];
  const isAnySaving = Object.keys(savingItemIds).length > 0;

  const handlePageSelect = (event: SelectChangeEvent<number>) => {
    setCurrentPage(Number(event.target.value));
  };

  if (isAttemptLoading || isExamLoading || isQuestionsLoading) {
    return <FullPageState message="Memuat ruang ujian..." />;
  }

  if (isAttemptError || isExamError || isQuestionsError || !attempt || !exam) {
    const errDetail =
      getApiErrorMessage(attemptError) ||
      getApiErrorMessage(questionsError) ||
      'Ruang ujian gagal dimuat. Silakan coba lagi.';
    return <FullPageState message={errDetail} error />;
  }

  if (!questions || questions.length === 0) {
    return <FullPageState message="Belum ada soal untuk revisi ujian ini." />;
  }

  const participantLabel = user?.username ?? (attempt.participant_id ? `Peserta #${attempt.participant_id}` : 'Peserta tryout');

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        maxWidth: '100%',
        overflowX: 'hidden',
        bgcolor: '#f8f9ff',
        color: '#0b1c30',
      }}
    >
      <Box
        component="header"
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          width: '100%',
          maxWidth: '100%',
          overflow: 'hidden',
          zIndex: 1200,
          bgcolor: 'rgba(248,249,255,0.96)',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
        }}
      >
        <Box
          sx={{
            minHeight: 80,
            width: '100%',
            boxSizing: 'border-box',
            px: { xs: 1.5, md: 3 },
            py: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: { xs: 1, sm: 2 },
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              flex: '1 1 auto',
              minWidth: 0,
              overflow: 'hidden',
            }}
          >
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
            <Box sx={{ minWidth: 0, overflow: 'hidden' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Typography
                  noWrap
                  sx={{
                    maxWidth: '100%',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    fontWeight: 800,
                    fontSize: { xs: '0.8rem', sm: '0.95rem' },
                  }}
                >
                  {exam.title}
                </Typography>
                <Chip
                  size="small"
                  label="Sesi aktif"
                  sx={{
                    bgcolor: '#dce9ff',
                    color: '#0037b0',
                    fontWeight: 700,
                    display: { xs: 'none', sm: 'inline-flex' },
                  }}
                />
              </Box>
              <Typography
                noWrap
                variant="caption"
                color="text.secondary"
                sx={{ display: { xs: 'none', sm: 'block' }, overflow: 'hidden', textOverflow: 'ellipsis' }}
              >
                <strong>Tryout:</strong> {totalQuestions} soal&nbsp;&nbsp;•&nbsp;&nbsp;
                <strong>{participantLabel}</strong>
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: { xs: 0.75, sm: 1.5 },
              flexShrink: 0,
              minWidth: 0,
            }}
          >
            <Button
              variant="contained"
              size="small"
              startIcon={<SupportAgentOutlinedIcon />}
              sx={{
                display: { xs: 'none', lg: 'inline-flex' },
                bgcolor: '#9a4200',
                '&:hover': { bgcolor: '#753000' },
              }}
              onClick={() =>
                setSnackbarMessage({
                  severity: 'info',
                  text: 'Hubungi pengawas ruangan atau admin ujian jika mengalami kendala teknis.',
                })
              }
            >
              Bantuan Pengawas
            </Button>
            <ExamTimer
              startedAt={attempt.started_at}
              expiresAt={attempt.expires_at}
              durationMinutes={exam.duration}
              onExpire={handleSubmitExam}
            />
            <Avatar sx={{ width: 32, height: 32, bgcolor: '#0037b0' }}>
              <PersonOutlineOutlinedIcon sx={{ fontSize: 19 }} />
            </Avatar>
          </Box>
        </Box>
      </Box>

      <Box
        component="main"
        sx={{
          pt: '80px',
          minHeight: '100vh',
          width: '100%',
          maxWidth: '100%',
          overflowX: 'hidden',
        }}
      >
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
              Sesi ujian terverifikasi (Snapshot Revision #{attempt.assessment_revision}). Jawaban otomatis tersimpan ke server.
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">
            {isAnySaving ? 'Menyimpan ke server...' : 'Semua perubahan tersinkron'}
          </Typography>
        </Box>

        <Box
          sx={{
            width: '100%',
            maxWidth: '100%',
            boxSizing: 'border-box',
            px: { xs: 0.75, md: 1 },
            py: 1.5,
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 2fr) minmax(320px, 1fr)' },
              gap: 2,
              alignItems: 'start',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                minWidth: 0,
                maxWidth: '100%',
              }}
            >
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
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.75,
                      px: 1,
                      py: 0.75,
                      borderRadius: 2,
                      bgcolor: '#eff4ff',
                    }}
                  >
                    <FormatSizeOutlinedIcon sx={{ color: '#0037b0', fontSize: 19 }} />
                    <Typography variant="caption" color="text.secondary">
                      Ukuran font
                    </Typography>
                    {(['sm', 'md', 'lg'] as FontScale[]).map((item) => (
                      <ButtonBase
                        key={item}
                        onClick={() => setFontScale(item)}
                        sx={{
                          width: 28,
                          height: 28,
                          borderRadius: 1,
                          bgcolor: fontScale === item ? '#0037b0' : 'transparent',
                          color: fontScale === item ? '#fff' : 'text.primary',
                          fontWeight: 800,
                        }}
                      >
                        {item === 'sm' ? 'A-' : item === 'lg' ? 'A+' : 'A'}
                      </ButtonBase>
                    ))}
                  </Box>
                  <Chip
                    icon={<MenuBookOutlinedIcon />}
                    label={`${questionsPerPage} soal per halaman`}
                    sx={{ display: { xs: 'none', sm: 'inline-flex' }, bgcolor: '#eff4ff' }}
                  />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip
                    icon={<VisibilityOutlinedIcon />}
                    label={`Halaman ${currentPage + 1} / ${totalPages} • Soal ${currentPage * questionsPerPage + 1} - ${Math.min((currentPage + 1) * questionsPerPage, totalQuestions)}`}
                    sx={{ bgcolor: '#dce1ff', color: '#0037b0', fontWeight: 700 }}
                  />
                  <IconButton
                    onClick={() => setAudioGuideOpen((open) => !open)}
                    color={audioGuideOpen ? 'primary' : 'default'}
                    aria-label="Bantuan audio"
                  >
                    <VolumeUpOutlinedIcon />
                  </IconButton>
                </Box>
              </Paper>

              {currentQuestions.map((question) => {
                const isMarked = markedForReview[question.id] === true;
                const answerValue = answers[question.id];
                const isAnswered = hasAnswerValue(answerValue);
                const isSaving = savingItemIds[question.id] === true;

                return (
                  <Card
                    key={question.id}
                    sx={{
                      p: { xs: 1.5, sm: 2.5 },
                      borderRadius: 3,
                      boxShadow: '0 2px 12px rgba(15,23,42,.05)',
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1,
                        flexWrap: 'wrap',
                        mb: 1.5,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: 1.5,
                            bgcolor: '#0037b0',
                            color: '#fff',
                            display: 'grid',
                            placeItems: 'center',
                            fontWeight: 800,
                          }}
                        >
                          {String(question.order).padStart(2, '0')}
                        </Box>
                        {question.section && (
                          <Chip
                            size="small"
                            label={`${question.section.code} • ${question.section.name}`}
                            sx={{ bgcolor: '#0037b0', color: '#fff', fontWeight: 700 }}
                          />
                        )}
                        <Chip
                          size="small"
                          label={questionTypeLabel(question.question_type)}
                          sx={{ bgcolor: '#dae2fd', color: '#3f465c', fontWeight: 700 }}
                        />
                        <Chip
                          size="small"
                          label={`Bobot ${question.weight}`}
                          variant="outlined"
                          sx={{ fontWeight: 600 }}
                        />
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={isMarked}
                              onChange={() => toggleMarkForReview(question.id)}
                              size="small"
                            />
                          }
                          label={
                            <Typography variant="caption" sx={{ color: '#753000', fontWeight: 800 }}>
                              Ragu-ragu
                            </Typography>
                          }
                          sx={{
                            m: 0,
                            px: 1,
                            borderRadius: 1.5,
                            bgcolor: isMarked ? '#ffdbca' : '#f8f9ff',
                          }}
                        />
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.5 }}
                        >
                          {isSaving ? (
                            <CloudSyncOutlinedIcon sx={{ fontSize: 16, color: '#9a4200' }} />
                          ) : (
                            <CloudDoneOutlinedIcon
                              sx={{ fontSize: 16, color: isAnswered ? '#0037b0' : '#747686' }}
                            />
                          )}
                          {isSaving
                            ? 'Menyimpan...'
                            : isAnswered
                              ? 'Tersimpan di server'
                              : 'Belum dijawab'}
                        </Typography>
                      </Box>
                    </Box>

                    {question.stimulus && (
                      <Paper
                        variant="outlined"
                        sx={{
                          p: 2,
                          mb: 2,
                          borderRadius: 2,
                          bgcolor: '#f1f5ff',
                          borderColor: '#c7d7fe',
                        }}
                      >
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#0037b0', mb: 0.75 }}>
                          {question.stimulus.title}
                        </Typography>
                        {question.stimulus.content && (
                          <Typography variant="body2" sx={{ whiteSpace: 'pre-line', lineHeight: 1.65 }}>
                            {question.stimulus.content}
                          </Typography>
                        )}
                        {question.stimulus.media_url && (
                          <Box
                            component="img"
                            src={question.stimulus.media_url}
                            alt={question.stimulus.title}
                            sx={{ mt: 1.5, maxWidth: '100%', maxHeight: 320, borderRadius: 2 }}
                          />
                        )}
                      </Paper>
                    )}

                    <Typography
                      sx={{
                        fontSize: scale.question,
                        lineHeight: 1.7,
                        whiteSpace: 'pre-line',
                        overflowWrap: 'anywhere',
                        mb: 2,
                      }}
                    >
                      {question.question_text}
                    </Typography>

                    {question.media_url && (
                      <Box
                        component="img"
                        src={question.media_url}
                        alt={`Gambar soal ${question.order}`}
                        sx={{ mb: 2, maxWidth: '100%', maxHeight: 340, borderRadius: 2 }}
                      />
                    )}

                    <QuestionInput
                      question={question}
                      answerValue={answerValue}
                      optionFontSize={scale.option}
                      onSingleSelect={(optId) => handleSingleChoiceChange(question.id, optId)}
                      onMultiToggle={(optId) => handleMultiChoiceToggle(question.id, optId)}
                      onTextChange={(text) => handleTextChange(question.id, text)}
                    />
                  </Card>
                );
              })}

              <Paper
                component="footer"
                sx={{
                  p: 2,
                  borderRadius: 3,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                  flexWrap: 'wrap',
                  minWidth: 0,
                  boxSizing: 'border-box',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: 'stretch',
                    gap: 1,
                    width: { xs: '100%', sm: 'auto' },
                    minWidth: 0,
                  }}
                >
                  <Button
                    fullWidth
                    disabled={currentPage === 0}
                    startIcon={<ArrowBackOutlinedIcon />}
                    onClick={() => setCurrentPage(currentPage - 1)}
                    sx={{ minWidth: 0, width: { xs: '100%', sm: 'auto' } }}
                  >
                    Sebelumnya
                  </Button>
                  <FormControl size="small" sx={{ minWidth: 0, width: { xs: '100%', sm: 210 } }}>
                    <Select value={currentPage} onChange={handlePageSelect}>
                      {Array.from({ length: totalPages }, (_, index) => (
                        <MenuItem key={index} value={index}>
                          Halaman {index + 1} ({index * questionsPerPage + 1} -{' '}
                          {Math.min((index + 1) * questionsPerPage, totalQuestions)})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Button
                    variant="contained"
                    fullWidth
                    disabled={currentPage >= totalPages - 1}
                    endIcon={<ArrowForwardOutlinedIcon />}
                    onClick={() => setCurrentPage(currentPage + 1)}
                    sx={{ minWidth: 0, width: { xs: '100%', sm: 'auto' } }}
                  >
                    Berikutnya
                  </Button>
                </Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    minWidth: 0,
                    width: { xs: '100%', sm: 'auto' },
                  }}
                >
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: isAnySaving ? '#9a4200' : '#0037b0',
                    }}
                  />
                  {isAnySaving ? 'Menyinkronkan jawaban...' : 'Jawaban tersimpan otomatis di server'}
                </Typography>
              </Paper>
            </Box>

            <Box
              component="aside"
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                minWidth: 0,
                maxWidth: '100%',
                position: { lg: 'sticky' },
                top: { lg: 96 },
              }}
            >
              <ExamQuestionNavigator
                questions={questions.map((question) => ({ id: question.id, order: question.order }))}
                onSubmit={handleSubmitExam}
                submitting={submitMutation.isPending}
              />

              <Paper sx={{ p: 2, borderRadius: 3, boxShadow: '0 2px 12px rgba(15,23,42,.06)' }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 1,
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                    Progres pengerjaan
                  </Typography>
                  <Typography variant="subtitle2" sx={{ color: '#0037b0', fontWeight: 800 }}>
                    {progress}%
                  </Typography>
                </Box>
                <Box sx={{ height: 10, bgcolor: '#eff4ff', borderRadius: 10, overflow: 'hidden' }}>
                  <Box
                    sx={{
                      width: `${progress}%`,
                      height: '100%',
                      bgcolor: '#0037b0',
                      borderRadius: 10,
                      transition: 'width .3s ease',
                    }}
                  />
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mt: 1.5 }}>
                  <ProgressStat label="Terjawab" value={answeredCount} />
                  <ProgressStat label="Ragu-ragu" value={markedCount} />
                  <ProgressStat label="Kosong" value={unansweredCount} />
                </Box>
              </Paper>

              <Paper sx={{ p: 2, borderRadius: 3, bgcolor: '#213145', color: '#eaf1ff' }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    mb: 1,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LockOutlinedIcon sx={{ fontSize: 18, color: '#b7c4ff' }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                      Status sesi
                    </Typography>
                  </Box>
                  <Chip
                    size="small"
                    label="Aman"
                    sx={{ bgcolor: 'rgba(220,225,255,.16)', color: '#b7c4ff' }}
                  />
                </Box>
                <Typography variant="body2" sx={{ color: 'rgba(234,241,255,.78)', lineHeight: 1.6 }}>
                  Jawaban dikirim otomatis ke backend dan tetap aman meski halaman dimuat ulang.
                </Typography>
              </Paper>

              <Alert severity="info" icon={<InfoOutlinedIcon />} sx={{ borderRadius: 3 }}>
                Pastikan seluruh jawaban sudah diperiksa sebelum mengakhiri ujian.
              </Alert>
            </Box>
          </Box>
        </Box>
      </Box>

      <Snackbar
        open={audioGuideOpen || snackbarMessage !== null}
        autoHideDuration={4000}
        onClose={() => {
          setAudioGuideOpen(false);
          setSnackbarMessage(null);
        }}
      >
        <Alert
          severity={audioGuideOpen ? 'info' : snackbarMessage?.severity ?? 'info'}
          onClose={() => {
            setAudioGuideOpen(false);
            setSnackbarMessage(null);
          }}
        >
          {audioGuideOpen
            ? 'Panduan audio siap diaktifkan setelah integrasi Web Speech API.'
            : snackbarMessage?.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}

function QuestionInput({
  question,
  answerValue,
  optionFontSize,
  onSingleSelect,
  onMultiToggle,
  onTextChange,
}: {
  question: AttemptQuestionSnapshot;
  answerValue?: {
    selectedOptionId?: number | null;
    selectedOptionIds?: number[];
    answerText?: string;
  };
  optionFontSize: string;
  onSingleSelect: (optionId: number) => void;
  onMultiToggle: (optionId: number) => void;
  onTextChange: (text: string) => void;
}) {
  if (TEXT_QUESTION_TYPES.has(question.question_type) || question.options.length === 0) {
    return (
      <TextField
        fullWidth
        multiline={question.question_type === 'ESSAY'}
        minRows={question.question_type === 'ESSAY' ? 4 : 1}
        placeholder={
          question.question_type === 'NUMERICAL'
            ? 'Masukkan jawaban angka...'
            : 'Tulis jawaban Anda di sini...'
        }
        value={answerValue?.answerText ?? ''}
        onChange={(event) => onTextChange(event.target.value)}
      />
    );
  }

  if (question.question_type === 'MULTIPLE_CHOICE') {
    const selectedIds = answerValue?.selectedOptionIds ?? [];
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>
          Pilih satu atau lebih jawaban yang benar.
        </Typography>
        {question.options.map((option) => {
          const isSelected = selectedIds.includes(option.id);
          return (
            <FormControlLabel
              key={option.id}
              control={
                <Checkbox
                  checked={isSelected}
                  onChange={() => onMultiToggle(option.id)}
                  sx={{ mr: 0.5 }}
                />
              }
              label={
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, width: '100%' }}>
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: 1.5,
                      flexShrink: 0,
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: isSelected ? '#0037b0' : '#e5eeff',
                      color: isSelected ? '#fff' : '#0b1c30',
                      fontWeight: 800,
                    }}
                  >
                    {optionLetter(option.order)}
                  </Box>
                  <Typography
                    sx={{
                      flex: 1,
                      fontSize: optionFontSize,
                      lineHeight: 1.5,
                      pt: 0.25,
                      fontWeight: isSelected ? 600 : 400,
                    }}
                  >
                    {option.option_text}
                  </Typography>
                </Box>
              }
              sx={{
                m: 0,
                width: '100%',
                px: 1.5,
                py: 1,
                borderRadius: 2,
                bgcolor: isSelected ? 'rgba(220,225,255,.55)' : '#fff',
                border: '1px solid',
                borderColor: isSelected ? '#0037b0' : '#e5eeff',
                '&:hover': { bgcolor: '#eff4ff' },
              }}
            />
          );
        })}
      </Box>
    );
  }

  const selectedAnswer = answerValue?.selectedOptionId;
  return (
    <RadioGroup
      value={selectedAnswer == null ? '' : String(selectedAnswer)}
      onChange={(event) => onSingleSelect(Number(event.target.value))}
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
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, width: '100%', minWidth: 0 }}>
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: 1.5,
                    flexShrink: 0,
                    display: 'grid',
                    placeItems: 'center',
                    bgcolor: isSelected ? '#0037b0' : '#e5eeff',
                    color: isSelected ? '#fff' : '#0b1c30',
                    fontWeight: 800,
                  }}
                >
                  {optionLetter(option.order)}
                </Box>
                <Typography
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    fontSize: optionFontSize,
                    lineHeight: 1.5,
                    overflowWrap: 'anywhere',
                    pt: 0.25,
                    fontWeight: isSelected ? 600 : 400,
                  }}
                >
                  {option.option_text}
                </Typography>
                {isSelected && (
                  <CheckCircleOutlinedIcon sx={{ color: '#0037b0', mt: 0.25, flexShrink: 0 }} />
                )}
              </Box>
            }
            sx={{
              m: 0,
              width: '100%',
              alignItems: 'stretch',
              px: 1.5,
              py: 1.25,
              borderRadius: 2,
              bgcolor: isSelected ? 'rgba(220,225,255,.55)' : '#fff',
              border: '1px solid',
              borderColor: isSelected ? '#0037b0' : '#e5eeff',
              '&:hover': { bgcolor: '#eff4ff' },
            }}
          />
        );
      })}
    </RadioGroup>
  );
}

function questionTypeLabel(type: string) {
  switch (type) {
    case 'SINGLE_CHOICE':
      return 'Pilihan Ganda';
    case 'MULTIPLE_CHOICE':
      return 'Pilihan Ganda Kompleks';
    case 'TRUE_FALSE':
      return 'Benar / Salah';
    case 'ESSAY':
      return 'Uraian / Essay';
    case 'SHORT_ANSWER':
      return 'Isian Singkat';
    case 'NUMERICAL':
      return 'Numerik';
    default:
      return type;
  }
}

function optionLetter(order: number) {
  return order >= 1 && order <= 26 ? String.fromCharCode(64 + order) : order;
}

function ProgressStat({ label, value }: { label: string; value: number }) {
  return (
    <Box sx={{ p: 1, bgcolor: '#eff4ff', borderRadius: 1.5 }}>
      <Typography variant="caption" color="text.secondary" noWrap>
        {label}
      </Typography>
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
