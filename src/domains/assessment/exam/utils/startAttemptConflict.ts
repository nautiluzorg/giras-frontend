import axios from 'axios';

export interface ActiveAttemptConflict {
  activeAttemptId: number;
  detail: string;
}

export function extractActiveAttemptConflict(error: unknown): ActiveAttemptConflict | null {
  if (!axios.isAxiosError(error) || error.response?.status !== 409) {
    return null;
  }
  const data = error.response.data;
  if (
    data &&
    typeof data === 'object' &&
    'active_attempt_id' in data &&
    typeof (data as { active_attempt_id?: unknown }).active_attempt_id === 'number'
  ) {
    const record = data as { active_attempt_id: number; detail?: unknown };
    return {
      activeAttemptId: record.active_attempt_id,
      detail:
        typeof record.detail === 'string' && record.detail.trim()
          ? record.detail
          : 'Anda masih memiliki sesi pengerjaan yang sedang berjalan untuk paket ini.',
    };
  }
  return null;
}
