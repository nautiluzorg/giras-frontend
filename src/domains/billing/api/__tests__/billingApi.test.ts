import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from '@/core/api/axios';

import { refundOrder } from '../billingApi';

vi.mock('@/core/api/axios', () => ({
  default: {
    post: vi.fn(),
  },
}));

describe('billingApi refundOrder', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('posts refund request with admin_note and revoke_access default true', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({
      data: { invoice_number: 'INV-2026-001', status: 'REFUNDED' },
    });

    const result = await refundOrder('INV-2026-001', {
      admin_note: 'Dana dikembalikan via transfer',
    });

    expect(api.post).toHaveBeenCalledWith('/billing/orders/INV-2026-001/refund/', {
      admin_note: 'Dana dikembalikan via transfer',
      revoke_access: true,
    });
    expect(result.status).toBe('REFUNDED');
  });

  it('respects explicit revoke_access false', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({
      data: { invoice_number: 'INV-2026-002', status: 'REFUNDED' },
    });

    await refundOrder('INV-2026-002', {
      admin_note: 'Partial goodwill refund',
      revoke_access: false,
    });

    expect(api.post).toHaveBeenCalledWith('/billing/orders/INV-2026-002/refund/', {
      admin_note: 'Partial goodwill refund',
      revoke_access: false,
    });
  });
});
