import { useEffect, useMemo, useState } from 'react';

interface UseExamTimerProps {
  startedAt: string | null;
  expiresAt?: string | null;
  durationMinutes: number;
}

interface UseExamTimerResult {
  remainingSeconds: number;
  isExpired: boolean;
  formattedTime: string;
  hours: number;
  minutes: number;
  seconds: number;
}

export function useExamTimer({
  startedAt,
  expiresAt,
  durationMinutes,
}: UseExamTimerProps): UseExamTimerResult {
  const deadline = useMemo(() => {
    if (expiresAt) {
      return new Date(expiresAt).getTime();
    }
    if (!startedAt) {
      return null;
    }
    return new Date(startedAt).getTime() + durationMinutes * 60 * 1000;
  }, [durationMinutes, expiresAt, startedAt]);

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (deadline === null) {
      return;
    }
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [deadline]);

  const remainingSeconds =
    deadline === null ? 0 : Math.max(0, Math.ceil((deadline - now) / 1000));

  const hours = Math.floor(remainingSeconds / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;

  const formattedTime = [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, '0'))
    .join(':');

  const isExpired = deadline !== null && remainingSeconds <= 0;

  return {
    remainingSeconds,
    isExpired,
    formattedTime,
    hours,
    minutes,
    seconds,
  };
}
