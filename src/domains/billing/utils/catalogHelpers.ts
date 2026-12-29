import type { TryoutPackage } from '../types/billing.types';

export type PriceBucketKey = 'free' | 'under_50k' | '50k_100k' | 'over_100k';

export type CatalogSortKey = 'featured' | 'lowest_price' | 'most_exams' | 'newest';

export interface CatalogFilterState {
  search: string;
  categories: string[];
  educationLevels: string[];
  priceBuckets: PriceBucketKey[];
  assessmentStatuses: string[];
  sortBy: CatalogSortKey;
}

export const PRICE_BUCKET_OPTIONS: { key: PriceBucketKey; label: string }[] = [
  { key: 'free', label: 'Gratis' },
  { key: 'under_50k', label: 'Di bawah Rp50rb' },
  { key: '50k_100k', label: 'Rp50rb – Rp100rb' },
  { key: 'over_100k', label: 'Di atas Rp100rb' },
];

export const CATALOG_SORT_OPTIONS: { key: CatalogSortKey; label: string }[] = [
  { key: 'featured', label: 'Pilihan & Unggulan' },
  { key: 'lowest_price', label: 'Harga Terendah' },
  { key: 'most_exams', label: 'Modul Terbanyak' },
  { key: 'newest', label: 'Terbaru' },
];

export function matchesPriceBucket(pkg: TryoutPackage, bucket: PriceBucketKey): boolean {
  if (bucket === 'free') return pkg.is_free || pkg.price_idr <= 0;
  if (pkg.is_free || pkg.price_idr <= 0) return false;
  if (bucket === 'under_50k') return pkg.price_idr < 50_000;
  if (bucket === '50k_100k') return pkg.price_idr >= 50_000 && pkg.price_idr <= 100_000;
  return pkg.price_idr > 100_000;
}

function matchesSearchQuery(pkg: TryoutPackage, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    pkg.title,
    pkg.subtitle,
    pkg.description,
    pkg.category_code,
    pkg.category_name,
    pkg.education_level_code ?? '',
    pkg.education_level_name ?? '',
    pkg.exam_type_name ?? '',
    pkg.assessment_status_label ?? '',
    pkg.code,
    pkg.badge,
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}

function matchesFiltersExcept(
  pkg: TryoutPackage,
  filters: CatalogFilterState,
  omit?: 'categories' | 'educationLevels' | 'priceBuckets' | 'assessmentStatuses',
): boolean {
  if (!matchesSearchQuery(pkg, filters.search)) return false;

  if (omit !== 'categories' && filters.categories.length > 0) {
    const code = (pkg.category_code || '').toUpperCase();
    if (!filters.categories.includes(code)) return false;
  }

  if (omit !== 'educationLevels' && filters.educationLevels.length > 0) {
    const lvl = (pkg.education_level_code || '').toUpperCase();
    if (!filters.educationLevels.includes(lvl)) return false;
  }

  if (omit !== 'priceBuckets' && filters.priceBuckets.length > 0) {
    if (!filters.priceBuckets.some((bucket) => matchesPriceBucket(pkg, bucket))) {
      return false;
    }
  }

  if (omit !== 'assessmentStatuses' && filters.assessmentStatuses.length > 0) {
    const status = (pkg.assessment_status || '').toUpperCase();
    if (!filters.assessmentStatuses.includes(status)) return false;
  }

  return true;
}

export function filterAndSortPackages(
  packages: TryoutPackage[],
  filters: CatalogFilterState,
): TryoutPackage[] {
  const filtered = packages.filter((pkg) => matchesFiltersExcept(pkg, filters));

  return [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
      case 'lowest_price': {
        if (a.price_idr !== b.price_idr) return a.price_idr - b.price_idr;
        return Number(b.is_featured) - Number(a.is_featured);
      }
      case 'most_exams': {
        if (b.exam_count !== a.exam_count) return b.exam_count - a.exam_count;
        return Number(b.is_featured) - Number(a.is_featured);
      }
      case 'newest': {
        return b.id - a.id;
      }
      case 'featured':
      default: {
        if (a.is_featured !== b.is_featured) return Number(b.is_featured) - Number(a.is_featured);
        if (a.is_owned !== b.is_owned) return Number(a.is_owned) - Number(b.is_owned);
        return b.exam_count - a.exam_count || a.price_idr - b.price_idr;
      }
    }
  });
}

export interface CatalogFacetCounts {
  categories: Record<string, number>;
  educationLevels: Record<string, number>;
  priceBuckets: Record<PriceBucketKey, number>;
  assessmentStatuses: Record<string, number>;
}

export function computeFacetCounts(
  packages: TryoutPackage[],
  filters: CatalogFilterState,
): CatalogFacetCounts {
  const categories: Record<string, number> = {};
  const educationLevels: Record<string, number> = {};
  const priceBuckets: Record<PriceBucketKey, number> = {
    free: 0,
    under_50k: 0,
    '50k_100k': 0,
    over_100k: 0,
  };
  const assessmentStatuses: Record<string, number> = {};

  for (const pkg of packages) {
    if (matchesFiltersExcept(pkg, filters, 'categories')) {
      const code = (pkg.category_code || '').toUpperCase();
      if (code) categories[code] = (categories[code] ?? 0) + 1;
    }

    if (matchesFiltersExcept(pkg, filters, 'educationLevels')) {
      const lvl = (pkg.education_level_code || '').toUpperCase();
      if (lvl) educationLevels[lvl] = (educationLevels[lvl] ?? 0) + 1;
    }

    if (matchesFiltersExcept(pkg, filters, 'priceBuckets')) {
      for (const option of PRICE_BUCKET_OPTIONS) {
        if (matchesPriceBucket(pkg, option.key)) {
          priceBuckets[option.key] += 1;
        }
      }
    }

    if (matchesFiltersExcept(pkg, filters, 'assessmentStatuses')) {
      const status = (pkg.assessment_status || '').toUpperCase();
      if (status) assessmentStatuses[status] = (assessmentStatuses[status] ?? 0) + 1;
    }
  }

  return { categories, educationLevels, priceBuckets, assessmentStatuses };
}

export function computeDiscountPercent(
  priceIdr: number,
  originalPriceIdr: number | null,
): number | null {
  if (!originalPriceIdr || originalPriceIdr <= 0 || originalPriceIdr <= priceIdr) {
    return null;
  }
  const pct = Math.round(((originalPriceIdr - priceIdr) / originalPriceIdr) * 100);
  return pct > 0 ? pct : null;
}

export function getPackageFooterTag(pkg: TryoutPackage): string {
  const parts = [
    pkg.category_code || pkg.category_name,
    pkg.education_level_name || pkg.exam_type_name,
  ]
    .map((part) => (part ?? '').trim())
    .filter(Boolean);

  if (parts.length === 0) return 'PAKET TRYOUT GIRAS';
  return parts.slice(0, 2).join(' · ').toUpperCase();
}
