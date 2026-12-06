import { useEffect, useRef } from 'react';

import { Box, Typography } from '@mui/material';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';

import { useExamTimer } from '../hooks/useExamTimer';

interface ExamTimerProps {
  startedAt: string | null;
  expiresAt?: string | null;
  durationMinutes: number;
  onExpire?: () => void;
}

export default function ExamTimer({
  startedAt,
  expiresAt,
  durationMinutes,
  onExpire,
}: ExamTimerProps) {
  const { remainingSeconds, formattedTime, isExpired } = useExamTimer({
    startedAt,
    expiresAt,
    durationMinutes,
  });

  const expiredFiredRef = useRef(false);

  useEffect(() => {
    if (isExpired && !expiredFiredRef.current) {
      expiredFiredRef.current = true;
      onExpire?.();
    }
  }, [isExpired, onExpire]);

  const isWarning = remainingSeconds <= 10 * 60;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        px: { xs: 1.5, sm: 2 },
        py: 1,
        borderRadius: 2,
        bgcolor: isWarning ? 'rgba(255, 218, 214, 0.72)' : '#d3e4fe',
        color: isWarning ? 'error.main' : 'text.primary',
        boxShadow: 'inset 0 1px 2px rgba(15, 23, 42, 0.06)',
        flexShrink: 0,
      }}
    >
      <Box sx={{ textAlign: 'right' }}>
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            fontWeight: 700,
            fontSize: { xs: '0.58rem', sm: '0.65rem' },
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'text.secondary',
          }}
        >
          {isExpired ? 'Waktu habis' : 'Sisa waktu'}
        </Typography>
        <Typography
          sx={{
            fontSize: { xs: '1.15rem', sm: '1.45rem' },
            lineHeight: 1.1,
            fontWeight: 800,
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: '-0.03em',
          }}
        >
          {formattedTime}
        </Typography>
      </Box>
      <TimerOutlinedIcon
        sx={{
          fontSize: { xs: 22, sm: 26 },
          animation: isWarning && !isExpired ? 'girasTimerPulse 1s infinite' : 'none',
          '@keyframes girasTimerPulse': {
            '0%, 100%': { opacity: 1 },
            '50%': { opacity: 0.45 },
          },
        }}
      />
    </Box>
  );
}
