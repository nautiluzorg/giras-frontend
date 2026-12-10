import { AxiosError } from 'axios';
import { describe, expect, it } from 'vitest';

import { extractActiveAttemptConflict } from '../utils/startAttemptConflict';

describe('extractActiveAttemptConflict', () => {
  it('extracts active_attempt_id and detail from 409 conflict response', () => {
    const err = new AxiosError('Conflict', undefined, undefined, undefined, {
      status: 409,
      statusText: 'Conflict',
      headers: {},
      config: {} as never,
      data: {
        detail: 'Anda masih memiliki attempt yang aktif.',
        active_attempt_id: 77,
      },
    });

    expect(extractActiveAttemptConflict(err)).toEqual({
      activeAttemptId: 77,
      detail: 'Anda masih memiliki attempt yang aktif.',
    });
  });

  it('returns null for non-409 errors or 409 without active_attempt_id', () => {
    const err403 = new AxiosError('Forbidden', undefined, undefined, undefined, {
      status: 403,
      statusText: 'Forbidden',
      headers: {},
      config: {} as never,
      data: { detail: 'Token salah' },
    });
    expect(extractActiveAttemptConflict(err403)).toBeNull();

    const err409Other = new AxiosError('Conflict', undefined, undefined, undefined, {
      status: 409,
      statusText: 'Conflict',
      headers: {},
      config: {} as never,
      data: { detail: 'Ujian belum dipublish' },
    });
    expect(extractActiveAttemptConflict(err409Other)).toBeNull();
  });
});
