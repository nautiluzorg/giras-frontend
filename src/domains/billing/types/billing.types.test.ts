import { describe, expect, it } from 'vitest';

import { formatRupiah } from './billing.types';

describe('formatRupiah', () => {
  it('returns GRATIS for zero or negative amounts', () => {
    expect(formatRupiah(0)).toBe('GRATIS');
    expect(formatRupiah(-5000)).toBe('GRATIS');
  });

  it('formats Indonesian Rupiah with thousands separator', () => {
    const formatted = formatRupiah(49000);
    expect(formatted).toContain('49.000');
    expect(formatted).toContain('Rp');
  });
});
