import type { MemberBulkImportAccount } from '../types/organization.types';

export interface QuotaMetricSummary {
  used: number;
  limit: number;
  isUnlimited: boolean;
  percent: number;
  isWarning: boolean;
  isExceeded: boolean;
  label: string;
}

export function computeQuotaMetric(used: number, limit: number): QuotaMetricSummary {
  const safeUsed = Math.max(0, used);
  const safeLimit = Math.max(0, limit);
  const isUnlimited = safeLimit === 0;

  if (isUnlimited) {
    return {
      used: safeUsed,
      limit: 0,
      isUnlimited: true,
      percent: 0,
      isWarning: false,
      isExceeded: false,
      label: `${safeUsed.toLocaleString('id-ID')} / Tidak dibatasi`,
    };
  }

  const rawPercent = (safeUsed / safeLimit) * 100;
  const percent = Math.min(100, Math.round(rawPercent * 10) / 10);
  const isExceeded = safeUsed >= safeLimit;
  const isWarning = !isExceeded && rawPercent >= 80;

  return {
    used: safeUsed,
    limit: safeLimit,
    isUnlimited: false,
    percent,
    isWarning,
    isExceeded,
    label: `${safeUsed.toLocaleString('id-ID')} / ${safeLimit.toLocaleString('id-ID')}`,
  };
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = String(value ?? '');
  // Neutralize potential spreadsheet formula injection for exported credentials
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildTempCredentialsCsv(accounts: MemberBulkImportAccount[]): string {
  const header = ['baris', 'username', 'email', 'nama_lengkap', 'kode_anggota', 'role', 'password_sementara'];
  const rows = accounts.map((acc) =>
    [
      acc.row,
      acc.username,
      acc.email,
      acc.full_name,
      acc.member_code,
      acc.role,
      acc.temporary_password,
    ]
      .map(escapeCsvCell)
      .join(','),
  );
  return `\uFEFF${header.join(',')}\n${rows.join('\n')}\n`;
}

export function formatIdrCurrency(amount: number): string {
  if (amount <= 0) return 'Gratis / Kustom';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatRemainingSeconds(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined) return '-';
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) {
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

export function getMonitorStatusMeta(status: string): {
  label: string;
  color: 'default' | 'primary' | 'success' | 'error' | 'warning';
} {
  switch (status) {
    case 'IN_PROGRESS':
      return { label: 'Mengerjakan', color: 'primary' };
    case 'SUBMITTED':
      return { label: 'Selesai', color: 'success' };
    case 'EXPIRED':
      return { label: 'Waktu Habis', color: 'error' };
    case 'NOT_STARTED':
    default:
      return { label: 'Belum Mulai', color: 'default' };
  }
}

export function getSessionTypeColor(
  sessionType: string,
): 'primary' | 'warning' | 'secondary' | 'default' {
  switch (sessionType) {
    case 'REGULAR':
      return 'primary';
    case 'MAKEUP':
      return 'warning';
    case 'REMEDIAL':
      return 'secondary';
    default:
      return 'default';
  }
}

