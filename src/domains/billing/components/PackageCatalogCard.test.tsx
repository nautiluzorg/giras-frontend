import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { TryoutPackage } from '../types/billing.types';
import PackageCatalogCard from './PackageCatalogCard';

function makePackage(overrides: Partial<TryoutPackage> = {}): TryoutPackage {
  return {
    id: 10,
    code: 'CPNS-SIM-1',
    slug: 'cpns-sim-1',
    title: 'Simulasi Persiapan SKD CPNS Paket 1',
    subtitle: 'Latihan soal HOTS lengkap dengan pembahasan',
    description: 'Simulasi lengkap',
    category_code: 'CPNS',
    category_name: 'CPNS',
    education_level_code: 'GENERAL',
    education_level_name: 'Umum',
    badge: 'Terlaris',
    highlights: ['110 soal TWK/TIU/TKP', 'Analisis per kompetensi'],
    price_idr: 30_000,
    original_price_idr: 50_000,
    duration_days: 60,
    is_free: false,
    is_featured: true,
    assessment_status: 'PREPARATION_SIMULATION',
    assessment_status_label: 'Simulasi Persiapan',
    effective_disclaimer: 'Paket simulasi latihan, bukan ujian resmi instansi.',
    exam_count: 6,
    is_owned: false,
    exams: [],
    ...overrides,
  };
}

describe('PackageCatalogCard', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('renders discount, Bagian 14 status/disclaimer, footer tag, and triggers onSelect', async () => {
    const onSelect = vi.fn();
    const pkg = makePackage();

    await act(async () => {
      root.render(
        <MemoryRouter>
          <PackageCatalogCard pkg={pkg} onSelect={onSelect} />
        </MemoryRouter>,
      );
    });

    expect(container.textContent).toContain('Simulasi Persiapan SKD CPNS Paket 1');
    expect(container.textContent).toContain('Hemat 40%');
    expect(container.textContent).toContain('Simulasi Persiapan');
    expect(container.textContent).toContain('Paket simulasi latihan, bukan ujian resmi instansi.');
    expect(container.textContent).toContain('6 modul');
    expect(container.textContent).toContain('60 hari');
    expect(container.textContent).toContain('CPNS · UMUM');

    const cta = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Pilih Paket'),
    );
    expect(cta).toBeDefined();

    await act(async () => {
      cta?.click();
    });

    expect(onSelect).toHaveBeenCalledWith(pkg);
  });

  it('shows Buka Ujian link when package is already owned', async () => {
    const pkg = makePackage({ is_owned: true, is_free: true, price_idr: 0, original_price_idr: null });

    await act(async () => {
      root.render(
        <MemoryRouter>
          <PackageCatalogCard pkg={pkg} onSelect={vi.fn()} />
        </MemoryRouter>,
      );
    });

    expect(container.textContent).toContain('Aktif');
    expect(container.textContent).toContain('GRATIS');
    const openLink = container.querySelector('a[href="/exams"]');
    expect(openLink?.textContent).toContain('Buka Ujian');
  });
});
