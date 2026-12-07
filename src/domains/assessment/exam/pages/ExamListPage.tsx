import { useMemo, useState } from 'react';

import {
  Alert,
  Box,
  Chip,
  Container,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';

import { useNavigate } from 'react-router-dom';

import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import { getApiErrorMessage } from '@/core/api/apiError';

import ExamCard from '../components/ExamCard';
import { useStartAttempt } from '../../attempt/hooks/useStartAttempts';
import { useExams } from '../hooks/useExams';
import type { Exam } from '../types/exam.types';

const CATEGORY_CHIPS = [
  { code: '', label: 'Semua' },
  { code: 'CPNS', label: 'CPNS' },
  { code: 'UTBK', label: 'UTBK-SNBT' },
  { code: 'KEDINASAN', label: 'Kedinasan' },
  { code: 'SD', label: 'SD' },
  { code: 'SMP', label: 'SMP' },
  { code: 'SMA', label: 'SMA' },
];

export default function ExamListPage() {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [startingExamId, setStartingExamId] = useState<number | null>(null);
  const navigate = useNavigate();
  const startAttemptMutation = useStartAttempt();

  const {
    data: exams,
    isLoading,
    isError,
  } = useExams(selectedCategory || undefined);

  const visibleExams = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return exams ?? [];
    }

    return (exams ?? []).filter((exam) =>
      exam.title.toLowerCase().includes(normalizedQuery)
    );
  }, [exams, query]);

  const handleStartExam = (exam: Exam) => {
    setStartingExamId(exam.id);

    startAttemptMutation.mutate(exam.id, {
      onSuccess: (attempt) => {
        navigate(`/attempts/${attempt.id}`);
      },
      onSettled: () => {
        setStartingExamId(null);
      },
    });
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
          px: { xs: 2, md: 4 },
          py: { xs: 3, md: 5 },
        }}
      >
        <Container maxWidth="xl" disableGutters>
          <Box sx={{ maxWidth: 820 }}>
            <Chip
              icon={<AssignmentOutlinedIcon />}
              label="GIRAS TRYOUT CATALOG"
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
              dengan alur pengerjaan dan timer yang terhubung ke backend.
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
            {CATEGORY_CHIPS.map((item) => {
              const active = selectedCategory === item.code;
              return (
                <Chip
                  key={item.code || 'ALL'}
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

          {startAttemptMutation.isError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {getApiErrorMessage(
                startAttemptMutation.error,
                'Gagal memulai ujian. Pastikan tryout sudah dipublish dan Anda memiliki akses.',
              )}
            </Alert>
          )}
        </Container>
      </Box>

      <Box sx={{ px: { xs: 2, md: 4 }, py: 2 }}>
        <Container maxWidth="xl" disableGutters>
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
              Data berasal dari backend GIRAS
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
        </Container>
      </Box>
    </Box>
  );
}
