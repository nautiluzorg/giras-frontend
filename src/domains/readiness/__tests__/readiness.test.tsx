import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import DimensionProfileCard from '@/domains/assessment/attempt/components/DimensionProfileCard';
import type { AttemptDimensionProfileSummary } from '@/domains/assessment/attempt/types/attempt.types';

import * as readinessApi from '../api/readinessApi';
import ReadinessPortalPage from '../pages/ReadinessPortalPage';

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

describe('DimensionProfileCard & ReadinessPortalPage (FE-4.2)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    vi.restoreAllMocks();
  });

  it('renders DimensionProfileCard with Bagian 14 non-diagnostic disclaimer and dominant dimensions', async () => {
    const profile: AttemptDimensionProfileSummary = {
      is_non_diagnostic: true,
      disclaimer:
        'Hasil profil ini bersifat eksploratif (non-diagnostik); bukan diagnosis psikologis dan bukan skor IQ.',
      dominant_dimensions: [
        { code: 'ANALYTICAL', name: 'Analitis & Investigatif', percentage: '87.500', band_label: 'Sangat Menonjol' },
      ],
      dimensions: [
        {
          dimension_id: 1,
          framework_code: 'INTEREST',
          code: 'ANALYTICAL',
          name: 'Analitis & Investigatif',
          color_hex: '#0037b0',
          raw_score: '7.000',
          max_possible_score: '8.000',
          percentage: '87.500',
          rank: 1,
          band_label: 'Sangat Menonjol',
          interpretation_summary: 'Menikmati pemecahan masalah berbasis logika dan data.',
          recommendations: 'Eksplorasi proyek riset atau data science.',
        },
      ],
    };

    await act(async () => {
      root.render(<DimensionProfileCard profile={profile} />);
    });

    const text = container.textContent ?? '';
    expect(text).toContain('Non-Diagnostik');
    expect(text).toContain('bukan diagnosis psikologis');
    expect(text).toContain('Analitis & Investigatif');
    expect(text).toContain('87.5%');
    expect(text).toContain('Eksplorasi proyek riset');
  });

  it('renders ReadinessPortalPage with tracks, Bagian 14 non-CBT disclaimer, and SNBP summary', async () => {
    vi.spyOn(readinessApi, 'listReadinessTracks').mockResolvedValue({
      count: 1,
      page: 1,
      page_size: 50,
      total_pages: 1,
      next: null,
      previous: null,
      results: [
        {
          id: 10,
          slug: 'pemetaan-snbp',
          title: 'Pemetaan Kesiapan Rapor SNBP',
          category_type: 'ACADEMIC_PORTFOLIO',
          category_type_label: 'Pemetaan Rapor & Prestasi (SNBP)',
          description: 'Catat rata-rata nilai rapor semester 1-5.',
          effective_disclaimer: 'SNBP adalah seleksi berbasis prestasi, bukan ujian CBT.',
          is_cbt_replacement: false,
          is_active: true,
          display_order: 1,
          metrics: [],
        },
      ],
    });

    vi.spyOn(readinessApi, 'getReadinessTrackSummary').mockResolvedValue({
      track_id: 10,
      slug: 'pemetaan-snbp',
      title: 'Pemetaan Kesiapan Rapor SNBP',
      category_type: 'ACADEMIC_PORTFOLIO',
      category_type_label: 'Pemetaan Rapor & Prestasi (SNBP)',
      is_cbt_replacement: false,
      effective_disclaimer: 'SNBP adalah seleksi berbasis prestasi, bukan ujian CBT.',
      checklist_total: 1,
      checklist_completed: 1,
      checklist_pct: 100,
      numeric_total: 0,
      numeric_on_target: 0,
      grade_avg_mean: 90.5,
      metrics: [
        {
          metric_id: 101,
          code: 'RAPOR_SEM1',
          name: 'Rata-rata Rapor Semester 1',
          metric_type: 'GRADE_AVG',
          unit: 'poin',
          target_value: '88.000',
          higher_is_better: true,
          guidance: 'Masukkan rata-rata nilai pengetahuan.',
          entry_count: 1,
          is_completed: null,
          latest_value: '90.500',
          first_value: '90.500',
          best_value: '90.500',
          delta_from_first: '0.000',
          target_progress_pct: 102.84,
          latest_recorded_date: '2026-12-12',
          history: [
            {
              id: 501,
              recorded_date: '2026-12-12',
              period_label: 'Semester 1',
              numeric_value: '90.500',
              is_completed: false,
              notes: '',
            },
          ],
        },
      ],
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <ReadinessPortalPage />
        </QueryClientProvider>,
      );
    });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 40));
    });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 40));
    });

    const text = container.textContent ?? '';
    expect(text).toContain('Tracker Kesiapan Non-CBT');
    expect(text).toContain('bukan ujian CBT');
    expect(text).toContain('90.50');
    expect(text).toContain('100%');
    expect(text).toContain('Rata-rata Rapor Semester 1');
  });
});
