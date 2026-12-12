import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { ExamScoreDistribution } from '@/domains/assessment/attempt/types/attempt.types';

import ScoreDistributionCard from './ScoreDistributionCard';

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

describe('ScoreDistributionCard', () => {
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
  });

  it('renders quartile stats, mean scaled score, and histogram labels', async () => {
    const sample: ExamScoreDistribution = {
      exam_id: 7,
      exam_title: 'TOEFL Prediction #1',
      attempt_count: 12,
      pass_count: 9,
      pass_rate_pct: 75.0,
      mean_score: 72.5,
      std_dev: 11.2,
      min_score: 45,
      max_score: 95,
      q1: 65,
      median: 74,
      q3: 82,
      mean_percentage: 72.5,
      mean_scaled_score: 540,
      histogram: [
        { label: '0–50%', min_pct: 0, max_pct: 50, count: 2 },
        { label: '50–100%', min_pct: 50, max_pct: 100, count: 10 },
      ],
    };

    await act(async () => {
      root.render(<ScoreDistributionCard distribution={sample} />);
    });

    const text = container.textContent ?? '';
    expect(text).toContain('Distribusi Nilai & Kuartil');
    expect(text).toContain('12 attempt');
    expect(text).toContain('65 / 74 / 82');
    expect(text).toContain('540');
    expect(text).toContain('50–100%');
  });
});
