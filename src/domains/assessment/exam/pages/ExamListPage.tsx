import { useMemo, useState } from 'react';

import {
  Alert,
  Box,
  Chip,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';

import { useNavigate, useSearchParams } from 'react-router-dom';

import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import { getApiErrorMessage } from '@/core/api/apiError';

import { useCatalogTaxonomy } from '@/domains/assessment/catalog/hooks/useCatalogTaxonomy';

import ExamCard from '../components/ExamCard';
import StartExamDialog from '../components/StartExamDialog';
import { extractActiveAttemptConflict } from '../utils/startAttemptConflict';
import { useStartAttempt } from '../../attempt/hooks/useStartAttempts';
import { useExams } from '../hooks/useExams';
import type { Exam } from '../types/exam.types';

interface StartDialogState {
  exam: Exam;
  mode: 'token' | 'resume';
  activeAttemptId?: number | null;
  conflictMessage?: string | null;
  errorMessage?: string | null;
}

export default function ExamListPage() {
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') ?? '';
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  const [query, setQuery] = useState(urlSearch);
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setQuery(urlSearch);
  }
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedEducationLevel, setSelectedEducationLevel] = useState('');
  const [startingExamId, setStartingExamId] = useState<number | null>(null);
  const [startDialog, setStartDialog] = useState<StartDialogState | null>(null);
  const navigate = useNavigate();
  const startAttemptMutation = useStartAttempt();

  const taxonomyQuery = useCatalogTaxonomy();

  const categoryChips = useMemo(() => {
    const items = taxonomyQuery.data?.exam_categories ?? [];
    return [
      { code: '', label: 'Semua Kategori' },
      ...items.map((cat) => ({ code: cat.code, label: cat.name })),
    ];
  }, [taxonomyQuery.data?.exam_categories]);

  const educationLevelChips = useMemo(() => {
    const items = taxonomyQuery.data?.education_levels ?? [];
    return [
      { code: '', label: 'Semua Jenjang' },
      ...items.map((lvl) => ({ code: lvl.code, label: lvl.name })),
    ];
  }, [taxonomyQuery.data?.education_levels]);

  const {
    data: exams,
    isLoading,
    isError,
  } = useExams({
    category: selectedCategory || undefined,
    education_level: selectedEducationLevel || undefined,
  });

  const visibleExams = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return exams ?? [];
    }

    return (exams ?? []).filter((exam) =>
      exam.title.toLowerCase().includes(normalizedQuery)
    );
  }, [exams, query]);

  const runStartAttempt = (
    exam: Exam,
    options?: { access_token?: string; resume_if_active?: boolean },
  ) => {
    setStartingExamId(exam.id);
    startAttemptMutation.mutate(
      { examId: exam.id, ...options },
      {
        onSuccess: (attempt) => {
          setStartDialog(null);
          navigate(`/attempts/${attempt.id}`);
        },
        onError: (error) => {
          const conflict = extractActiveAttemptConflict(error);
          if (conflict) {
            setStartDialog({
              exam,
              mode: 'resume',
              activeAttemptId: conflict.activeAttemptId,
              conflictMessage: conflict.detail,
              errorMessage: null,
            });
            return;
          }
          const message =
            getApiErrorMessage(
              error,
              'Gagal memulai ujian. Pastikan tryout sudah dipublish dan Anda memiliki akses.',
            ) ?? 'Gagal memulai ujian.';
          setStartDialog((prev) => (prev ? { ...prev, errorMessage: message } : prev));
        },
        onSettled: () => {
          setStartingExamId(null);
        },
      },
    );
  };

  const handleStartExam = (exam: Exam) => {
    if (exam.requires_token) {
      setStartDialog({ exam, mode: 'token', errorMessage: null });
      return;
    }
    runStartAttempt(exam);
  };

  return (
    <Box
      sx={{
        minHeight: '100%',
        bgcolor: '#f8f9ff',
        color: '#0b1c30',
        borderRadius: 2,
        overflow: 'hidden',
      }}
    >
      <Box
        component="section"
        sx={{
          bgcolor: '#eff4ff',
          px: { xs: 2, md: 3 },
          py: { xs: 3, md: 4 },
          borderRadius: 3,
        }}
      >
        <Box sx={{ width: '100%' }}>
          <Box sx={{ maxWidth: 820 }}>
            <Chip
              icon={<AssignmentOutlinedIcon />}
              label="KATALOG TRYOUT GIRAS"
              size="small"
              sx={{
                bgcolor: '#dce9ff',
                color: '#0037b0',
                fontWeight: 900,
                letterSpacing: '.05em',
              }}
            />
            <Typography
              component="h1"
              sx={{
                mt: 1.5,
                fontSize: { xs: '1.8rem', sm: '2.5rem' },
                lineHeight: 1.15,
                fontWeight: 900,
                letterSpacing: '-.04em',
              }}
            >
              Pilih Paket Ujian dan Mulai Tryoutmu
            </Typography>
            <Typography sx={{ mt: 1.5, color: '#434655', lineHeight: 1.8 }}>
              Temukan paket ujian yang tersedia di GIRAS, lalu mulai simulasi
              dengan timer server otomatis dan penilaian langsung.
            </Typography>
          </Box>

          <TextField
            fullWidth
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari paket ujian..."
            sx={{
              mt: 3,
              bgcolor: '#fff',
              borderRadius: 2,
              '& .MuiOutlinedInput-root': { borderRadius: 2 },
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlinedIcon color="action" />
                  </InputAdornment>
                ),
              },
            }}
          />

          <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: 'wrap', gap: 1 }}>
            {categoryChips.map((item) => {
              const active = selectedCategory === item.code;
              return (
                <Chip
                  key={`cat-${item.code || 'ALL'}`}
                  label={item.label}
                  clickable
                  onClick={() => setSelectedCategory(item.code)}
                  color={active ? 'primary' : 'default'}
                  variant={active ? 'filled' : 'outlined'}
                  sx={{ fontWeight: 700, bgcolor: active ? '#0037b0' : '#fff' }}
                />
              );
            })}
          </Stack>

          {educationLevelChips.length > 1 && (
            <Stack direction="row" spacing={1} sx={{ mt: 1.25, flexWrap: 'wrap', gap: 0.75 }}>
              {educationLevelChips.map((item) => {
                const active = selectedEducationLevel === item.code;
                return (
                  <Chip
                    key={`lvl-${item.code || 'ALL'}`}
                    size="small"
                    label={item.label}
                    clickable
                    onClick={() => setSelectedEducationLevel(item.code)}
                    color={active ? 'secondary' : 'default'}
                    variant={active ? 'filled' : 'outlined'}
                    sx={{ fontWeight: 700, bgcolor: active ? undefined : '#fff' }}
                  />
                );
              })}
            </Stack>
          )}

          {startAttemptMutation.isError && !startDialog && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {getApiErrorMessage(
                startAttemptMutation.error,
                'Gagal memulai ujian. Pastikan tryout sudah dipublish dan Anda memiliki akses.',
              )}
            </Alert>
          )}
        </Box>
      </Box>

      <Box sx={{ py: 2.5 }}>
        <Box sx={{ width: '100%' }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              flexWrap: 'wrap',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography sx={{ fontWeight: 900 }}>Daftar Paket Ujian</Typography>
              <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: '#c4c5d7' }} />
              <Typography variant="caption" color="text.secondary">
                {isLoading ? 'Memuat paket...' : `${visibleExams.length} paket tersedia`}
              </Typography>
            </Box>
            <Typography
              variant="caption"
              sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#475569' }}
            >
              <VerifiedUserOutlinedIcon sx={{ fontSize: 16, color: '#2563eb' }} />
              Tersinkronisasi otomatis dengan akun GIRAS
            </Typography>
          </Box>

          <Box sx={{ mt: 2 }}>
            {isLoading && <LoadingState message="Memuat daftar paket ujian..." />}

            {isError && <ErrorState message="Gagal mengambil daftar paket ujian." />}

            {!isLoading && !isError && visibleExams.length === 0 && (
              <Paper sx={{ p: 4, borderRadius: 3 }}>
                <EmptyState
                  title={query ? 'Paket tidak ditemukan' : 'Belum ada paket ujian'}
                  description={
                    query
                      ? 'Coba ubah kata pencarianmu.'
                      : 'Belum tersedia paket ujian yang dapat dikerjakan.'
                  }
                />
              </Paper>
            )}

            {!isLoading && !isError && visibleExams.length > 0 && (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, 1fr)',
                    lg: 'repeat(3, 1fr)',
                  },
                  gap: 2,
                }}
              >
                {visibleExams.map((exam) => (
                  <ExamCard
                    key={exam.id}
                    exam={exam}
                    isStarting={startingExamId === exam.id}
                    onStart={handleStartExam}
                  />
                ))}
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      <StartExamDialog
        open={Boolean(startDialog)}
        exam={startDialog?.exam ?? null}
        mode={startDialog?.mode ?? 'token'}
        activeAttemptId={startDialog?.activeAttemptId}
        conflictMessage={startDialog?.conflictMessage}
        errorMessage={startDialog?.errorMessage}
        isSubmitting={startAttemptMutation.isPending}
        onClose={() => setStartDialog(null)}
        onSubmitToken={(accessToken) => {
          if (startDialog?.exam) {
            runStartAttempt(startDialog.exam, { access_token: accessToken });
          }
        }}
        onResumeAttempt={(accessToken) => {
          if (startDialog?.exam) {
            runStartAttempt(startDialog.exam, {
              resume_if_active: true,
              access_token: accessToken,
            });
          }
        }}
      />
    </Box>
  );
}
