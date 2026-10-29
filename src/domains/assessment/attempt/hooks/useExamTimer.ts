import { useEffect, useMemo, useState } from 'react';

interface UseExamTimerProps {
  startedAt: string | null;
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
  durationMinutes,
}: UseExamTimerProps): UseExamTimerResult {
  // ========================================
  // DEADLINE
  // ========================================

  const deadline = useMemo(() => {
    if (!startedAt) {
      return null;
    }

    const startedTime =
      new Date(startedAt).getTime();

    return (
      startedTime +
      durationMinutes * 60 * 1000
    );
  }, [
    startedAt,
    durationMinutes,
  ]);

  // ========================================
  // REMAINING SECONDS
  // ========================================

  const [now, setNow] = useState(() => Date.now());

  // ========================================
  // COUNTDOWN
  // ========================================

  useEffect(() => {
    if (deadline === null) {
      return;
    }

    const interval =
      window.setInterval(() => {
        setNow(Date.now());
      }, 1000);

    return () => {
      window.clearInterval(
        interval
      );
    };
  }, [
    deadline,
  ]);

  const remainingSeconds =
    deadline === null
      ? 0
      : Math.max(0, Math.ceil((deadline - now) / 1000));

  // ========================================
  // TIME CALCULATION
  // ========================================

  const hours =
    Math.floor(
      remainingSeconds / 3600
    );

  const minutes =
    Math.floor(
      (remainingSeconds % 3600) /
        60
    );

  const seconds =
    remainingSeconds % 60;

  // ========================================
  // FORMATTED TIME
  // ========================================

  const formattedTime =
    [
      hours,
      minutes,
      seconds,
    ]
      .map((value) =>
        String(value).padStart(
          2,
          '0'
        )
      )
      .join(':');

  // ========================================
  // EXPIRED
  // ========================================

  const isExpired =
    deadline !== null &&
    remainingSeconds <= 0;

  // ========================================
  // RETURN
  // ========================================

  return {
    remainingSeconds,
    isExpired,
    formattedTime,
    hours,
    minutes,
    seconds,
  };
}
