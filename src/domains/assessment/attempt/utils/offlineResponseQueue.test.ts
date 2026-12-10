import { AxiosError } from 'axios';
import { beforeEach, describe, expect, it } from 'vitest';

import {
  clearPendingResponses,
  enqueuePendingResponse,
  isRetryableNetworkError,
  loadPendingResponses,
  removePendingResponse,
} from './offlineResponseQueue';

describe('offlineResponseQueue', () => {
  const attemptId = 42;

  beforeEach(() => {
    window.localStorage.clear();
  });

  it('enqueues and merges partial responses by item_id without losing queued answer or review flag', () => {
    enqueuePendingResponse(attemptId, { item_id: 101, selected_option_id: 1 });
    enqueuePendingResponse(attemptId, { item_id: 101, is_marked_for_review: true });
    enqueuePendingResponse(attemptId, { item_id: 101, selected_option_id: 3 });
    enqueuePendingResponse(attemptId, { item_id: 102, answer_text: '210' });

    const pending = loadPendingResponses(attemptId);
    expect(Object.keys(pending)).toHaveLength(2);
    expect(pending[101].selected_option_id).toBe(3);
    expect(pending[101].is_marked_for_review).toBe(true);
    expect(pending[102].answer_text).toBe('210');
  });

  it('removes individual items and clears storage when queue empties', () => {
    enqueuePendingResponse(attemptId, { item_id: 101, selected_option_id: 2 });
    const afterRemove = removePendingResponse(attemptId, 101);
    expect(Object.keys(afterRemove)).toHaveLength(0);
    expect(window.localStorage.getItem(`giras_pending_responses_${attemptId}`)).toBeNull();
  });

  it('clears all pending responses for an attempt', () => {
    enqueuePendingResponse(attemptId, { item_id: 101, selected_option_id: 2 });
    enqueuePendingResponse(attemptId, { item_id: 102, selected_option_ids: [4, 5] });
    clearPendingResponses(attemptId);
    expect(loadPendingResponses(attemptId)).toEqual({});
  });

  it('classifies network/5xx errors as retryable and 4xx business errors as non-retryable', () => {
    const networkErr = new AxiosError('Network Error');
    expect(isRetryableNetworkError(networkErr)).toBe(true);

    const server503 = new AxiosError('Service Unavailable', undefined, undefined, undefined, {
      status: 503,
      statusText: 'Service Unavailable',
      headers: {},
      config: {} as never,
      data: {},
    });
    expect(isRetryableNetworkError(server503)).toBe(true);

    const expired409 = new AxiosError('Conflict', undefined, undefined, undefined, {
      status: 409,
      statusText: 'Conflict',
      headers: {},
      config: {} as never,
      data: { detail: 'Attempt expired' },
    });
    expect(isRetryableNetworkError(expired409)).toBe(false);
  });
});
