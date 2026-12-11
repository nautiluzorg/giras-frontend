import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  Alert,
  Avatar,
  Box,
  Button,
  ButtonBase,
  Chip,
  FormControl,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Typography,
  type SelectChangeEvent,
} from '@mui/material';

import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CloudOffOutlinedIcon from '@mui/icons-material/CloudOffOutlined';
import FormatSizeOutlinedIcon from '@mui/icons-material/FormatSizeOutlined';
import FullscreenOutlinedIcon from '@mui/icons-material/FullscreenOutlined';
import GppMaybeOutlinedIcon from '@mui/icons-material/GppMaybeOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import SyncOutlinedIcon from '@mui/icons-material/SyncOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VolumeUpOutlinedIcon from '@mui/icons-material/VolumeUpOutlined';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';

import { getApiErrorMessage } from '@/core/api/apiError';
import { useAuthStore } from '@/core/auth/authStore';

import { useExam } from '../../exam/hooks/useExam';
import { saveAttemptResponse, sendAttemptHeartbeat, submitAttempt } from '../api/attemptApi';
import AttemptQuestionCard from '../components/AttemptQuestionCard';
import ExamQuestionNavigator from '../components/ExamQuestionNavigator';
import ExamTimer from '../components/ExamTimer';
import { useAttempt } from '../hooks/useAttempt';
import { useAttemptQuestions } from '../hooks/useAttemptQuestions';
import { useExamProctoring } from '../hooks/useExamProctoring';
import { hasAnswerValue, useAttemptStore } from '../stores/attemptStore';
import type { SaveAttemptResponsePayload } from '../types/attempt.types';
import {
  clearPendingResponses,
  enqueuePendingResponse,
  isRetryableNetworkError,
  loadPendingResponses,
  removePendingResponse,
} from '../utils/offlineResponseQueue';

type FontScale = 'sm' | 'md' | 'lg';

const fontScaleValues: Record<FontScale, { question: string; option: string }> = {
  sm: { question: '0.95rem', option: '0.8rem' },
  md: { question: '1rem', option: '0.9rem' },
  lg: { question: '1.15rem', option: '1rem' },
};

export default function ExamAttemptPage() {
  const { attemptId } = useParams();
  const attemptIdNumber = Number(attemptId);
  return <ExamAttemptContent key={attemptIdNumber} attemptIdNumber={attemptIdNumber} />;
}

function ExamAttemptContent({ attemptIdNumber }: { attemptIdNumber: number }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [audioGuideOpen, setAudioGuideOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState<{
    severity: 'info' | 'error' | 'success' | 'warning';
    text: string;
  } | null>(null);
  const [savingItemIds, setSavingItemIds] = useState<Record<number, boolean>>({});
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [pendingQueue, setPendingQueue] = useState<Record<number, SaveAttemptResponsePayload>>(() =>
    loadPendingResponses(attemptIdNumber),
  );
  const [isFlushingQueue, setIsFlushingQueue] = useState(false);

  const textTimersRef = useRef<Record<number, number>>({});
  const pendingTextPayloadsRef = useRef<Record<number, SaveAttemptResponsePayload>>({});
  const hydratedAttemptRef = useRef<number | null>(null);
  const flushingRef = useRef(false);
  const prevExtraTimeRef = useRef<number | null>(null);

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
      clearPendingResponses(attempt.id);
      navigate(`/attempts/${attempt.id}/result`, { replace: true });
    }
  }, [attempt, navigate]);

  // Reset store and hydrate saved responses (overlaying any unsynced local responses)
  useEffect(() => {
    if (attempt?.id && questions && hydratedAttemptRef.current !== attempt.id) {
      hydratedAttemptRef.current = attempt.id;
      resetAttempt();
      const localPending = loadPendingResponses(attempt.id);
      hydrateAnswers(questions, localPending);
    }
  }, [attempt?.id, hydrateAnswers, questions, resetAttempt]);

  // Cleanup pending debounce timers on unmount
  useEffect(() => {
    const timers = textTimersRef.current;
    return () => {
      Object.values(timers).forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  const persistSingleResponse = useCallback(
    async (payload: SaveAttemptResponsePayload): Promise<'synced' | 'queued' | 'rejected'> => {
      // Always persist locally first so sudden disconnect/refresh never drops an answer
      const updatedQueue = enqueuePendingResponse(attemptIdNumber, payload);
      setPendingQueue(updatedQueue);

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return 'queued';
      }

      setSavingItemIds((prev) => ({ ...prev, [payload.item_id]: true }));
      try {
        await saveAttemptResponse(attemptIdNumber, payload);
        const afterRemove = removePendingResponse(attemptIdNumber, payload.item_id);
        setPendingQueue(afterRemove);
        return 'synced';
      } catch (err) {
        if (isRetryableNetworkError(err)) {
          return 'queued';
        }
        // Non-retryable 4xx error (e.g. attempt already expired/submitted)
        const afterRemove = removePendingResponse(attemptIdNumber, payload.item_id);
        setPendingQueue(afterRemove);
        setSnackbarMessage({
          severity: 'error',
          text: getApiErrorMessage(err, 'Gagal menyimpan jawaban ke server.') ?? 'Gagal menyimpan.',
        });
        queryClient.invalidateQueries({ queryKey: ['attempt', attemptIdNumber] });
        return 'rejected';
      } finally {
        setSavingItemIds((prev) => {
          const next = { ...prev };
          delete next[payload.item_id];
          return next;
        });
      }
    },
    [attemptIdNumber, queryClient],
  );

  const flushPendingQueue = useCallback(
    async (showSuccessToast = false): Promise<boolean> => {
      if (flushingRef.current) return false;
      const queued = loadPendingResponses(attemptIdNumber);
      const items = Object.values(queued);
      if (items.length === 0) return true;
      if (typeof navigator !== 'undefined' && !navigator.onLine) return false;

      flushingRef.current = true;
      setIsFlushingQueue(true);
      let syncedCount = 0;

      try {
        for (const payload of items) {
          const outcome = await persistSingleResponse(payload);
          if (outcome === 'queued') {
            return false;
          }
          if (outcome === 'synced') {
            syncedCount += 1;
          }
        }
        if (showSuccessToast && syncedCount > 0) {
          setSnackbarMessage({
            severity: 'success',
            text: `${syncedCount} jawaban lokal berhasil disinkronkan ke server.`,
          });
        }
        return Object.keys(loadPendingResponses(attemptIdNumber)).length === 0;
      } finally {
        flushingRef.current = false;
        setIsFlushingQueue(false);
      }
    },
    [attemptIdNumber, persistSingleResponse],
  );

  // Track browser online/offline events & auto-flush when connection returns
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      void flushPendingQueue(true);
    };
    const handleOffline = () => {
      setIsOnline(false);
      setSnackbarMessage({
        severity: 'warning',
        text: 'Koneksi internet terputus. Jawaban Anda tetap tersimpan lokal dan akan disinkronkan otomatis saat sinyal kembali.',
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [flushPendingQueue]);

  // Periodic background retry when online with pending responses
  const pendingCount = Object.keys(pendingQueue).length;
  useEffect(() => {
    if (!isOnline || pendingCount === 0) return;

    const initialRetry = window.setTimeout(() => {
      void flushPendingQueue(false);
    }, 2000);
    const intervalId = window.setInterval(() => {
      void flushPendingQueue(false);
    }, 15000);

    return () => {
      window.clearTimeout(initialRetry);
      window.clearInterval(intervalId);
    };
  }, [flushPendingQueue, isOnline, pendingCount]);

  // Periodic heartbeat to report live proctor connectivity and receive extend-time / force-submit updates
  const attemptStatus = attempt?.status;
  const initialExtraTime = attempt?.extra_time_minutes ?? 0;
  useEffect(() => {
    if (attemptStatus !== 'IN_PROGRESS' || !isOnline) {
      return;
    }

    if (prevExtraTimeRef.current === null) {
      prevExtraTimeRef.current = initialExtraTime;
    }

    let cancelled = false;
    const pingHeartbeat = async () => {
      try {
        const updated = await sendAttemptHeartbeat(attemptIdNumber);
        if (cancelled) return;
        const prevExtra = prevExtraTimeRef.current ?? 0;
        const nextExtra = updated.extra_time_minutes ?? 0;
        if (nextExtra > prevExtra) {
          const addedMinutes = nextExtra - prevExtra;
          setSnackbarMessage({
            severity: 'info',
            text: `Pengawas menambahkan waktu pengerjaan sebesar +${addedMinutes} menit.`,
          });
        }
        prevExtraTimeRef.current = nextExtra;
        queryClient.setQueryData(['attempt', attemptIdNumber], updated);
      } catch {
        // Transient network hiccup; next interval will retry
      }
    };

    const intervalId = window.setInterval(() => {
      void pingHeartbeat();
    }, 30_000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void pingHeartbeat();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [attemptIdNumber, attemptStatus, initialExtraTime, isOnline, queryClient]);

  // Warn before closing tab if unsynced answers exist
  useEffect(() => {
    if (pendingCount === 0) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [pendingCount]);

  const submitMutation = useMutation({
    mutationFn: () => submitAttempt(attemptIdNumber),
    onSuccess: () => {
      clearPendingResponses(attemptIdNumber);
      setPendingQueue({});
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

  const handleSubmitExam = useCallback(async () => {
    if (submitMutation.isPending) return;

    // Flush any debounced text answers immediately before final submission
    const pendingTextEntries = Object.entries(textTimersRef.current);
    for (const [idStr, timerId] of pendingTextEntries) {
      window.clearTimeout(timerId);
      const qId = Number(idStr);
      delete textTimersRef.current[qId];
      const buffered = pendingTextPayloadsRef.current[qId];
      if (buffered) {
        delete pendingTextPayloadsRef.current[qId];
        enqueuePendingResponse(attemptIdNumber, buffered);
      }
    }

    const synced = await flushPendingQueue(false);
    if (!synced) {
      setSnackbarMessage({
        severity: 'error',
        text: 'Masih ada jawaban yang belum tersinkron ke server. Pastikan koneksi internet aktif lalu coba kumpulkan kembali.',
      });
      return;
    }

    submitMutation.mutate();
  }, [attemptIdNumber, flushPendingQueue, submitMutation]);

  const handleToggleMarkForReview = useCallback(
    (questionId: number) => {
      const nextMarked = markedForReview[questionId] !== true;
      toggleMarkForReview(questionId);
      void persistSingleResponse({
        item_id: questionId,
        is_marked_for_review: nextMarked,
      });
    },
    [markedForReview, persistSingleResponse, toggleMarkForReview],
  );

  const handleSingleChoiceChange = (questionId: number, optionId: number) => {
    setAnswer(questionId, optionId);
    void persistSingleResponse({ item_id: questionId, selected_option_id: optionId });
  };

  const handleMultiChoiceToggle = (questionId: number, optionId: number) => {
    const current = answers[questionId]?.selectedOptionIds ?? [];
    const next = current.includes(optionId)
      ? current.filter((id) => id !== optionId)
      : [...current, optionId];
    setMultiAnswer(questionId, next);
    void persistSingleResponse({ item_id: questionId, selected_option_ids: next });
  };

  const handleTextChange = useCallback(
    (questionId: number, text: string) => {
      setTextAnswer(questionId, text);
      const payload: SaveAttemptResponsePayload = { item_id: questionId, answer_text: text };
      pendingTextPayloadsRef.current[questionId] = payload;
      if (textTimersRef.current[questionId]) {
        window.clearTimeout(textTimersRef.current[questionId]);
      }
      textTimersRef.current[questionId] = window.setTimeout(() => {
        delete textTimersRef.current[questionId];
        delete pendingTextPayloadsRef.current[questionId];
        void persistSingleResponse(payload);
      }, 600);
    },
    [persistSingleResponse, setTextAnswer],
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

  const handleViolationAlert = useCallback(
    (message: string, autoSubmitted: boolean) => {
      setSnackbarMessage({
        severity: autoSubmitted ? 'error' : 'warning',
        text: message,
      });
      if (autoSubmitted) {
        clearPendingResponses(attemptIdNumber);
        queryClient.invalidateQueries({ queryKey: ['attempt', attemptIdNumber] });
        queryClient.invalidateQueries({ queryKey: ['attempt-result', attemptIdNumber] });
        navigate(`/attempts/${attemptIdNumber}/result`, { replace: true });
      }
    },
    [attemptIdNumber, navigate, queryClient],
  );

  const proctoring = useExamProctoring({
    attemptId: attemptIdNumber,
    enabled: Boolean(attempt && attempt.status === 'IN_PROGRESS' && exam),
    initialViolations: attempt?.violation_count ?? 0,
    requireFullscreen: Boolean(exam?.require_fullscreen),
    disableCopyPaste: exam?.disable_copy_paste ?? true,
    maxViolations: exam?.max_violations ?? 0,
    onViolationAlert: handleViolationAlert,
  });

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
            bgcolor: !isOnline ? '#fef2f2' : pendingCount > 0 ? '#fffbeb' : '#dce9ff',
            borderBottom: !isOnline || pendingCount > 0 ? '1px solid' : 'none',
            borderColor: !isOnline ? '#fecaca' : '#fde68a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            {!isOnline ? (
              <CloudOffOutlinedIcon sx={{ fontSize: 18, color: '#b91c1c' }} />
            ) : (
              <ShieldOutlinedIcon sx={{ fontSize: 18, color: pendingCount > 0 ? '#9a4200' : '#0037b0' }} />
            )}
            <Typography
              variant="caption"
              sx={{
                fontWeight: 600,
                color: !isOnline ? '#991b1b' : pendingCount > 0 ? '#92400e' : 'inherit',
              }}
            >
              {!isOnline
                ? `Mode Offline — ${pendingCount} jawaban tersimpan aman di perangkat dan akan disinkronkan otomatis saat sinyal kembali.`
                : pendingCount > 0
                  ? `${pendingCount} jawaban tersimpan lokal menunggu sinkronisasi ke server.`
                  : `Sesi ujian terverifikasi (Snapshot Revision #${attempt.assessment_revision}). Jawaban otomatis tersimpan ke server.`}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Chip
              size="small"
              icon={
                proctoring.violationCount > 0 ? (
                  <GppMaybeOutlinedIcon sx={{ fontSize: 16 }} />
                ) : (
                  <ShieldOutlinedIcon sx={{ fontSize: 16 }} />
                )
              }
              color={proctoring.violationCount > 0 ? 'warning' : 'success'}
              variant={proctoring.violationCount > 0 ? 'filled' : 'outlined'}
              label={
                proctoring.maxViolations > 0
                  ? `Pelanggaran: ${proctoring.violationCount}/${proctoring.maxViolations}`
                  : proctoring.violationCount > 0
                    ? `Pelanggaran tercatat: ${proctoring.violationCount}`
                    : 'Integritas Aman'
              }
              sx={{ fontWeight: 700, fontSize: '0.72rem' }}
            />
            {!proctoring.isFullscreen && (
              <Button
                size="small"
                variant={exam.require_fullscreen ? 'contained' : 'outlined'}
                color={exam.require_fullscreen ? 'warning' : 'primary'}
                startIcon={<FullscreenOutlinedIcon sx={{ fontSize: 16 }} />}
                onClick={() => void proctoring.requestFullscreen()}
                sx={{ py: 0.25, fontSize: '0.72rem' }}
              >
                {exam.require_fullscreen ? 'Aktifkan Layar Penuh (Wajib)' : 'Layar Penuh'}
              </Button>
            )}
            {pendingCount > 0 && isOnline && (
              <Button
                size="small"
                variant="outlined"
                color="warning"
                disabled={isFlushingQueue}
                startIcon={<SyncOutlinedIcon sx={{ fontSize: 16 }} />}
                onClick={() => void flushPendingQueue(true)}
                sx={{ py: 0.25, fontSize: '0.72rem' }}
              >
                {isFlushingQueue ? 'Menyinkronkan...' : 'Sinkronkan Sekarang'}
              </Button>
            )}
            <Typography variant="caption" color="text.secondary">
              {!isOnline
                ? 'Offline (tersimpan lokal)'
                : isAnySaving || isFlushingQueue
                  ? 'Menyimpan ke server...'
                  : pendingCount > 0
                    ? `${pendingCount} antre sinkronisasi`
                    : 'Semua perubahan tersinkron'}
            </Typography>
          </Box>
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

              {currentQuestions.map((question) => (
                <AttemptQuestionCard
                  key={question.id}
                  question={question}
                  answerValue={answers[question.id]}
                  isMarked={markedForReview[question.id] === true}
                  isSaving={savingItemIds[question.id] === true}
                  isPendingLocal={Boolean(pendingQueue[question.id])}
                  disableCopyPaste={exam.disable_copy_paste !== false}
                  questionFontSize={scale.question}
                  optionFontSize={scale.option}
                  onToggleMark={handleToggleMarkForReview}
                  onSingleSelect={handleSingleChoiceChange}
                  onMultiToggle={handleMultiChoiceToggle}
                  onTextChange={handleTextChange}
                />
              ))}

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
                      background: !isOnline
                        ? '#b91c1c'
                        : isAnySaving || isFlushingQueue || pendingCount > 0
                          ? '#9a4200'
                          : '#0037b0',
                    }}
                  />
                  {!isOnline
                    ? `Offline (${pendingCount} tersimpan lokal)`
                    : isAnySaving || isFlushingQueue
                      ? 'Menyinkronkan jawaban...'
                      : pendingCount > 0
                        ? `${pendingCount} jawaban menunggu sinkronisasi`
                        : 'Jawaban tersimpan otomatis di server'}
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
                    label={!isOnline ? 'Offline' : pendingCount > 0 ? 'Sinkron...' : 'Aman'}
                    sx={{
                      bgcolor: !isOnline
                        ? 'rgba(239,68,68,.28)'
                        : pendingCount > 0
                          ? 'rgba(245,158,11,.28)'
                          : 'rgba(220,225,255,.16)',
                      color: !isOnline ? '#fecaca' : pendingCount > 0 ? '#fde68a' : '#b7c4ff',
                    }}
                  />
                </Box>
                <Typography variant="body2" sx={{ color: 'rgba(234,241,255,.78)', lineHeight: 1.6 }}>
                  Jawaban dikirim otomatis ke backend dan dicadangkan lokal saat sinyal terganggu agar tidak hilang meski halaman dimuat ulang.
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
