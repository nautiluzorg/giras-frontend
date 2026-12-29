export const PUBLIC_NAVBAR_HEIGHT = 72;

export const PUBLIC_CONTAINER_SX = {
  width: 'min(1720px, calc(100% - 40px))',
  mx: 'auto',
} as const;

export const NAV_COLORS = {
  ink: '#16161a',
  muted: '#6b7280',
  primary: '#2f6feb',
  primaryLight: '#4c86f0',
  primarySoft: '#eaf1ff',
  surfaceAlt: '#f7f8fa',
  hairline: 'rgba(148, 163, 184, 0.28)',
  line: '#e5e7eb',
} as const;

export const PUBLIC_PRIMARY_NAV_ITEMS = [
  { label: 'Beranda', to: '/' },
  { label: 'Paket Ujian', to: '/packages' },
  { label: 'Kategori', to: '/kategori' },
  { label: 'Fitur', to: '/fitur' },
] as const;

export const PUBLIC_SECONDARY_NAV_ITEMS = [
  { label: 'Solusi Institusi', to: '/solusi' },
] as const;

export const PUBLIC_NAV_ITEMS = [
  ...PUBLIC_PRIMARY_NAV_ITEMS,
  ...PUBLIC_SECONDARY_NAV_ITEMS,
] as const;
