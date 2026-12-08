import { useCallback, useEffect, useRef, useState } from 'react';

import { reportProctoringEvent } from '../api/attemptApi';
import type { ProctoringEventType } from '../types/attempt.types';

const SESSION_STORAGE_KEY = 'giras_cbt_client_session_id';

function getOrCreateClientSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `sess-${Date.now()}`;
  }
}

const EVENT_LABELS: Record<ProctoringEventType, string> = {
  TAB_SWITCH: 'Perpindahan tab / aplikasi terdeteksi',
  WINDOW_BLUR: 'Jendela ujian kehilangan fokus',
  FULLSCREEN_EXIT: 'Anda keluar dari mode layar penuh',
  COPY_ATTEMPT: 'Menyalin/memotong teks soal tidak diperbolehkan',
  CONTEXT_MENU: 'Klik kanan dinonaktifkan selama ujian',
  MULTIPLE_SESSION: 'Terdeteksi akses sesi ganda dari perangkat/tab lain',
  FULLSCREEN_ENTER: 'Mode layar penuh diaktifkan',
};

interface UseExamProctoringOptions {
  attemptId: number;
  enabled: boolean;
  initialViolations?: number;
  requireFullscreen?: boolean;
  disableCopyPaste?: boolean;
  maxViolations?: number;
  onViolationAlert: (message: string, autoSubmitted: boolean) => void;
}

export function useExamProctoring({
  attemptId,
  enabled,
  initialViolations = 0,
  requireFullscreen = false,
  disableCopyPaste = true,
  maxViolations = 0,
  onViolationAlert,
}: UseExamProctoringOptions) {
  const [violationCount, setViolationCount] = useState(initialViolations);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false,
  );
  const sessionIdRef = useRef<string>(getOrCreateClientSessionId());
  const lastEventAtRef = useRef<Record<string, number>>({});
  const enteredFullscreenRef = useRef(false);
  const onAlertRef = useRef(onViolationAlert);

  useEffect(() => {
    onAlertRef.current = onViolationAlert;
  }, [onViolationAlert]);

  const sendEvent = useCallback(
    async (eventType: ProctoringEventType, metadata?: Record<string, unknown>) => {
      if (!enabled || !attemptId) return;

      // Throttle identical events within 1.5s to prevent duplicate noise
      const now = Date.now();
      const prevTs = lastEventAtRef.current[eventType] ?? 0;
      if (now - prevTs < 1500) return;
      lastEventAtRef.current[eventType] = now;

      try {
        const res = await reportProctoringEvent(attemptId, {
          event_type: eventType,
          client_session_id: sessionIdRef.current,
          metadata,
        });
        setViolationCount(res.violation_count);

        if (eventType !== 'FULLSCREEN_ENTER') {
          const limitSuffix =
            res.max_violations > 0 ? ` (${res.violation_count}/${res.max_violations})` : ` (Total: ${res.violation_count})`;
          const extra = res.auto_submitted
            ? ' Batas pelanggaran tercapai — ujian otomatis dikumpulkan.'
            : res.session_conflict
              ? ' Sesi ganda dari tab/perangkat lain juga tercatat.'
              : '';
          onAlertRef.current(
            `Peringatan Integritas: ${EVENT_LABELS[eventType]}${limitSuffix}.${extra}`,
            res.auto_submitted,
          );
        }
      } catch {
        // Ignore network errors for proctoring telemetry while offline
      }
    },
    [attemptId, enabled],
  );

  const requestFullscreen = useCallback(async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Browser may block fullscreen if not triggered directly by user gesture
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        void sendEvent('TAB_SWITCH', { visibility: 'hidden' });
      }
    };

    const handleFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (active) {
        enteredFullscreenRef.current = true;
        void sendEvent('FULLSCREEN_ENTER');
      } else if (enteredFullscreenRef.current || requireFullscreen) {
        void sendEvent('FULLSCREEN_EXIT');
      }
    };

    const handleCopyOrCut = (event: ClipboardEvent) => {
      if (!disableCopyPaste) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      event.preventDefault();
      void sendEvent('COPY_ATTEMPT', { action: event.type });
    };

    const handleContextMenu = (event: MouseEvent) => {
      if (!disableCopyPaste) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      event.preventDefault();
      void sendEvent('CONTEXT_MENU');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('copy', handleCopyOrCut);
    document.addEventListener('cut', handleCopyOrCut);
    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('copy', handleCopyOrCut);
      document.removeEventListener('cut', handleCopyOrCut);
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [disableCopyPaste, enabled, requireFullscreen, sendEvent]);

  return {
    violationCount: Math.max(violationCount, initialViolations),
    maxViolations,
    isFullscreen,
    requestFullscreen,
  };
}
