import { describe, expect, it } from 'vitest';

import {
  buildTempCredentialsCsv,
  computeQuotaMetric,
  formatIdrCurrency,
  formatRemainingSeconds,
  getMonitorStatusMeta,
  getSessionTypeColor,
} from '../orgHelpers';

describe('orgHelpers', () => {
  it('computes unlimited, normal, warning (>=80%), and exceeded quota metrics', () => {
    const unlimited = computeQuotaMetric(42, 0);
    expect(unlimited.isUnlimited).toBe(true);
    expect(unlimited.isWarning).toBe(false);
    expect(unlimited.isExceeded).toBe(false);
    expect(unlimited.label).toContain('Tidak dibatasi');

    const normal = computeQuotaMetric(50, 100);
    expect(normal.percent).toBe(50);
    expect(normal.isWarning).toBe(false);
    expect(normal.isExceeded).toBe(false);

    const warning = computeQuotaMetric(85, 100);
    expect(warning.percent).toBe(85);
    expect(warning.isWarning).toBe(true);
    expect(warning.isExceeded).toBe(false);

    const exceeded = computeQuotaMetric(120, 100);
    expect(exceeded.percent).toBe(100);
    expect(exceeded.isWarning).toBe(false);
    expect(exceeded.isExceeded).toBe(true);
  });

  it('builds one-time temporary credentials CSV with BOM and formula-injection protection', () => {
    const csv = buildTempCredentialsCsv([
      {
        row: 2,
        username: 'siswa_baru',
        email: 'siswa@school.id',
        full_name: '=SUM(A1:A2)',
        member_code: 'NIS-001',
        role: 'STUDENT',
        temporary_password: 'Tmp#Password123',
      },
    ]);

    expect(csv.startsWith('\uFEFFbaris,username,email,nama_lengkap,kode_anggota,role,password_sementara\n')).toBe(
      true,
    );
    expect(csv).toContain("'=SUM(A1:A2)");
    expect(csv).toContain('Tmp#Password123');
  });

  it('formats IDR currency safely', () => {
    expect(formatIdrCurrency(0)).toBe('Gratis / Kustom');
    expect(formatIdrCurrency(2500000)).toContain('2.500.000');
  });

  it('formats remaining seconds and monitor/session status metadata', () => {
    expect(formatRemainingSeconds(null)).toBe('-');
    expect(formatRemainingSeconds(65)).toBe('01:05');
    expect(formatRemainingSeconds(3661)).toBe('01:01:01');

    expect(getMonitorStatusMeta('IN_PROGRESS')).toEqual({ label: 'Mengerjakan', color: 'primary' });
    expect(getMonitorStatusMeta('EXPIRED')).toEqual({ label: 'Waktu Habis', color: 'error' });
    expect(getSessionTypeColor('MAKEUP')).toBe('warning');
    expect(getSessionTypeColor('REMEDIAL')).toBe('secondary');
  });
});
