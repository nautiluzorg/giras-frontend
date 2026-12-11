import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from '@/core/api/axios';

import { sendAttemptHeartbeat } from '../attemptApi';

vi.mock('@/core/api/axios', () => ({
  default: {
    post: vi.fn(),
  },
}));

describe('attemptApi sendAttemptHeartbeat', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('posts heartbeat to /attempts/:id/heartbeat/ and returns updated attempt', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({
      data: {
        id: 88,
        status: 'IN_PROGRESS',
        extra_time_minutes: 10,
        remaining_seconds: 1200,
      },
    });

    const result = await sendAttemptHeartbeat(88);

    expect(api.post).toHaveBeenCalledWith('/attempts/88/heartbeat/', {});
    expect(result.extra_time_minutes).toBe(10);
    expect(result.remaining_seconds).toBe(1200);
  });
});
