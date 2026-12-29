import { describe, expect, it } from 'vitest';

import type { TryoutPackage } from '../types/billing.types';
import {
  computeDiscountPercent,
  computeFacetCounts,
  filterAndSortPackages,
  getPackageFooterTag,
  type CatalogFilterState,
} from './catalogHelpers';

function makePkg(overrides: Partial<TryoutPackage> = {}): TryoutPackage {
  return {
    id: 1,
    code: 'PKG-1',
    slug: 'pkg-1',
    title: 'Simulasi Persiapan SKD #1',
    subtitle: 'Latihan terstruktur TWK, TIU, TKP',
    description: 'Deskripsi paket',
    category_code: 'CPNS',
    category_name: 'CPNS',
    education_level_code: 'GENERAL',
    education_level_name: 'Umum',
    badge: 'Populer',
    highlights: ['Pembahasan lengkap', 'Timer real-time'],
    price_idr: 45_000,
    original_price_idr: 60_000,
    duration_days: 90,
    is_free: false,
    is_featured: true,
    assessment_status: 'PREPARATION_SIMULATION',
    assessment_status_label: 'Simulasi Persiapan',
    effective_disclaimer: 'Simulasi persiapan, bukan ujian resmi.',
    exam_count: 5,
    is_owned: false,
    exams: [],
    ...overrides,
  };
}

const baseFilters: CatalogFilterState = {
  search: '',
  categories: [],
  educationLevels: [],
  priceBuckets: [],
  assessmentStatuses: [],
  sortBy: 'featured',
};

describe('catalogHelpers', () => {
  const samplePackages: TryoutPackage[] = [
    makePkg({
      id: 1,
      title: 'Simulasi SKD CPNS Intensif',
      category_code: 'CPNS',
      education_level_code: 'GENERAL',
      price_idr: 75_000,
      original_price_idr: 100_000,
      exam_count: 10,
      is_featured: true,
      is_free: false,
    }),
    makePkg({
      id: 2,
      title: 'Tryout UTBK Gratis Pemula',
      category_code: 'UTBK',
      category_name: 'UTBK-SNBT',
      education_level_code: 'SMA_SMK',
      education_level_name: 'SMA / SMK',
      price_idr: 0,
      original_price_idr: null,
      exam_count: 2,
      is_featured: false,
      is_free: true,
    }),
    makePkg({
      id: 3,
      title: 'Paket Drill TKA Matematika SMA',
      category_code: 'TKA',
      category_name: 'TKA',
      education_level_code: 'SMA_SMK',
      education_level_name: 'SMA / SMK',
      price_idr: 35_000,
      original_price_idr: 50_000,
      exam_count: 4,
      is_featured: false,
      is_free: false,
    }),
    makePkg({
      id: 4,
      title: 'Bundel Kedinasan Premium',
      category_code: 'KEDINASAN',
      education_level_code: 'GENERAL',
      price_idr: 150_000,
      original_price_idr: 200_000,
      exam_count: 15,
      is_featured: false,
      is_free: false,
    }),
  ];

  it('filters by multi-select category, education level, and price bucket', () => {
    const res = filterAndSortPackages(samplePackages, {
      ...baseFilters,
      categories: ['UTBK', 'TKA'],
      educationLevels: ['SMA_SMK'],
      priceBuckets: ['under_50k'],
    });
    expect(res.map((p) => p.id)).toEqual([3]);
  });

  it('sorts by lowest_price, most_exams, newest, and featured', () => {
    expect(
      filterAndSortPackages(samplePackages, { ...baseFilters, sortBy: 'lowest_price' }).map(
        (p) => p.id,
      ),
    ).toEqual([2, 3, 1, 4]);

    expect(
      filterAndSortPackages(samplePackages, { ...baseFilters, sortBy: 'most_exams' }).map(
        (p) => p.id,
      ),
    ).toEqual([4, 1, 3, 2]);

    expect(
      filterAndSortPackages(samplePackages, { ...baseFilters, sortBy: 'newest' }).map(
        (p) => p.id,
      ),
    ).toEqual([4, 3, 2, 1]);

    expect(
      filterAndSortPackages(samplePackages, { ...baseFilters, sortBy: 'featured' })[0].id,
    ).toBe(1);
  });

  it('computes smart facet counts excluding current facet dimension', () => {
    const counts = computeFacetCounts(samplePackages, {
      ...baseFilters,
      categories: ['UTBK'],
    });
    // Category facet still reflects all categories matching other filters
    expect(counts.categories.CPNS).toBe(1);
    expect(counts.categories.UTBK).toBe(1);
    expect(counts.categories.TKA).toBe(1);
    // Price facet reflects only UTBK packages (id=2 is free)
    expect(counts.priceBuckets.free).toBe(1);
    expect(counts.priceBuckets.under_50k).toBe(0);
    expect(counts.educationLevels.SMA_SMK).toBe(1);
  });

  it('computes discount percentage safely', () => {
    expect(computeDiscountPercent(75_000, 100_000)).toBe(25);
    expect(computeDiscountPercent(50_000, 50_000)).toBeNull();
    expect(computeDiscountPercent(0, null)).toBeNull();
  });

  it('formats uppercase footer tag cleanly', () => {
    expect(getPackageFooterTag(samplePackages[1])).toBe('UTBK · SMA / SMK');
    expect(
      getPackageFooterTag(
        makePkg({ category_code: '', category_name: '', education_level_name: '', exam_type_name: '' }),
      ),
    ).toBe('PAKET TRYOUT GIRAS');
  });
});
