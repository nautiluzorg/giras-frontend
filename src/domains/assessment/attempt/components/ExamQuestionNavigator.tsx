import { useMemo, useState } from 'react';

import {
  Box,
  Button,
  ButtonBase,
  Chip,
  Divider,
  Typography,
} from '@mui/material';

import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';

import { hasAnswerValue, useAttemptStore } from '../stores/attemptStore';

type PaletteFilter = 'all' | 'answered' | 'marked' | 'unanswered';

interface NavigatorQuestion {
  id: number;
  order: number;
}

interface ExamQuestionNavigatorProps {
  questions: NavigatorQuestion[];
  onSubmit: () => void;
  submitting?: boolean;
}

const filterLabels: Record<PaletteFilter, string> = {
  all: 'Semua',
  answered: 'Jawab',
  marked: 'Ragu',
  unanswered: 'Kosong',
};

export default function ExamQuestionNavigator({
  questions,
  onSubmit,
  submitting = false,
}: ExamQuestionNavigatorProps) {
  const [filter, setFilter] = useState<PaletteFilter>('all');
  const [showSummary, setShowSummary] = useState(false);

  const currentQuestionIndex = useAttemptStore(
    (state) => state.currentQuestionIndex,
  );
  const answers = useAttemptStore((state) => state.answers);
  const markedForReview = useAttemptStore((state) => state.markedForReview);
  const goToQuestion = useAttemptStore((state) => state.goToQuestion);

  const answeredCount = questions.filter((question) =>
    hasAnswerValue(answers[question.id]),
  ).length;
  const markedCount = questions.filter(
    (question) => markedForReview[question.id] === true,
  ).length;
  const unansweredCount = questions.length - answeredCount;

  const visibleQuestions = useMemo(() => {
    return questions
      .map((question, index) => ({ question, index }))
      .filter(({ question }) => {
        if (filter === 'answered') return hasAnswerValue(answers[question.id]);
        if (filter === 'marked') return markedForReview[question.id] === true;
        if (filter === 'unanswered') return !hasAnswerValue(answers[question.id]);
        return true;
      });
  }, [answers, filter, markedForReview, questions]);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
      }}
    >
      <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'background.paper', boxShadow: '0 2px 12px rgba(15, 23, 42, 0.06)' }}>
        {showSummary ? (
          <SummaryView
            answeredCount={answeredCount}
            markedCount={markedCount}
            unansweredCount={unansweredCount}
            submitting={submitting}
            onCancel={() => setShowSummary(false)}
            onSubmit={onSubmit}
          />
        ) : (
          <>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            mb: 1.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <GridViewOutlinedIcon color="primary" />
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
              Navigasi Soal
            </Typography>
          </Box>
          <Chip
            label={`${questions.length} Soal`}
            size="small"
            sx={{ bgcolor: '#dce9ff', color: '#0037b0', fontWeight: 700 }}
          />
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: 0.5,
            p: 0.5,
            bgcolor: '#eff4ff',
            borderRadius: 2,
            mb: 1.5,
          }}
        >
          {(Object.keys(filterLabels) as PaletteFilter[]).map((item) => {
            const count =
              item === 'all'
                ? questions.length
                : item === 'answered'
                  ? answeredCount
                  : item === 'marked'
                    ? markedCount
                    : unansweredCount;

            return (
              <ButtonBase
                key={item}
                onClick={() => setFilter(item)}
                sx={{
                  minWidth: 0,
                  px: 0.5,
                  py: 0.75,
                  borderRadius: 1.5,
                  color: item === 'marked' ? '#753000' : 'text.secondary',
                  bgcolor: filter === item ? 'background.paper' : 'transparent',
                  fontSize: '0.7rem',
                  fontWeight: filter === item ? 800 : 600,
                  boxShadow: filter === item ? '0 1px 4px rgba(15,23,42,.08)' : 'none',
                }}
              >
                <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {filterLabels[item]} ({count})
                </Box>
              </ButtonBase>
            );
          })}
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(6, minmax(0, 1fr))',
              sm: 'repeat(8, minmax(0, 1fr))',
              lg: 'repeat(5, minmax(0, 1fr))',
            },
            gap: 1,
            maxHeight: 290,
            overflowY: 'auto',
            pr: 0.5,
          }}
        >
          {visibleQuestions.map(({ question, index }) => {
            const isCurrent = index === currentQuestionIndex;
            const isAnswered = hasAnswerValue(answers[question.id]);
            const isMarked = markedForReview[question.id] === true;

            let background = '#f8f9ff';
            let color = '#434655';

            if (isMarked) {
              background = '#9a4200';
              color = '#ffffff';
            } else if (isAnswered) {
              background = '#0037b0';
              color = '#ffffff';
            }

            return (
              <ButtonBase
                key={question.id}
                onClick={() => goToQuestion(index)}
                title={`Soal ${question.order}`}
                aria-label={`Soal ${question.order}${isMarked ? ', ditandai ragu-ragu' : isAnswered ? ', sudah dijawab' : ', belum dijawab'}`}
                aria-current={isCurrent ? 'step' : undefined}
                sx={{
                  minWidth: 0,
                  minHeight: 42,
                  position: 'relative',
                  borderRadius: 1.5,
                  bgcolor: background,
                  color,
                  fontWeight: 800,
                  fontSize: '0.75rem',
                  border: isCurrent ? '2px solid #0037b0' : '1px solid transparent',
                  boxShadow: isCurrent ? '0 0 0 2px #ffffff, 0 0 0 4px #0037b0' : 'none',
                  '&:hover': { filter: 'brightness(0.97)' },
                }}
              >
                {isMarked ? <FlagOutlinedIcon sx={{ fontSize: 14 }} /> : String(question.order).padStart(2, '0')}
                {!isMarked && isAnswered && (
                  <Box
                    component="span"
                    sx={{
                      position: 'absolute',
                      bottom: 3,
                      width: 5,
                      height: 5,
                      borderRadius: '50%',
                      bgcolor: 'background.paper',
                    }}
                  />
                )}
              </ButtonBase>
            );
          })}
        </Box>

        <Divider sx={{ my: 1.5 }} />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 1,
            color: 'text.secondary',
          }}
        >
          <Legend color="#0037b0" label="Sudah terjawab" />
          <Legend color="#9a4200" label="Ragu-ragu" />
          <Legend color="#f8f9ff" label="Belum dijawab" bordered />
          <Legend color="#ffffff" label="Sedang aktif" bordered active />
        </Box>

            <Button
              fullWidth
              variant="contained"
              startIcon={<FlagOutlinedIcon />}
              onClick={() => setShowSummary(true)}
              sx={{
                mt: 2,
                py: 1.5,
                bgcolor: '#9a4200',
                '&:hover': { bgcolor: '#753000' },
              }}
            >
              Kumpulkan &amp; Akhiri Ujian
            </Button>
          </>
        )}
      </Box>
    </Box>
  );
}

function SummaryView({
  answeredCount,
  markedCount,
  unansweredCount,
  submitting,
  onCancel,
  onSubmit,
}: {
  answeredCount: number;
  markedCount: number;
  unansweredCount: number;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: () => void;
}) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <WarningAmberOutlinedIcon sx={{ color: '#9a4200' }} />
        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
          Ringkasan Pengerjaan
        </Typography>
      </Box>

      <Typography variant="body2" color="text.secondary">
        Periksa kembali status jawaban sebelum ujian benar-benar dikirim.
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr', gap: 1 }}>
        <SummaryStat label="Sudah dijawab" value={answeredCount} color="#0037b0" />
        <SummaryStat label="Ragu-ragu" value={markedCount} color="#9a4200" />
        <SummaryStat label="Belum dijawab" value={unansweredCount} color="#ba1a1a" />
      </Box>

      <Box sx={{ p: 1.25, borderRadius: 2, bgcolor: '#eff4ff' }}>
        <Typography variant="caption" color="text.secondary">
          Setelah dikumpulkan, jawaban tidak dapat diubah kembali.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
        <Button fullWidth variant="outlined" onClick={onCancel} disabled={submitting}>
          Periksa Kembali
        </Button>
        <Button
          fullWidth
          variant="contained"
          onClick={onSubmit}
          disabled={submitting}
          sx={{ bgcolor: '#9a4200', '&:hover': { bgcolor: '#753000' } }}
        >
          {submitting ? 'Mengirim...' : 'Kumpulkan'}
        </Button>
      </Box>
    </Box>
  );
}

function SummaryStat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1.25, borderRadius: 1.5, bgcolor: '#f8f9ff' }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography sx={{ color, fontWeight: 800 }}>{value}</Typography>
    </Box>
  );
}

function Legend({
  color,
  label,
  bordered = false,
  active = false,
}: {
  color: string;
  label: string;
  bordered?: boolean;
  active?: boolean;
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
      <Box
        sx={{
          width: 13,
          height: 13,
          flexShrink: 0,
          borderRadius: 0.75,
          bgcolor: color,
          border: bordered ? '1px solid #c4c5d7' : 'none',
          boxShadow: active ? '0 0 0 2px #0037b0' : 'none',
        }}
      />
      <Typography variant="caption" noWrap color="text.secondary">
        {label}
      </Typography>
    </Box>
  );
}
