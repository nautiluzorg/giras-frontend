import { describe, expect, it, vi } from 'vitest';

import api from '@/core/api/axios';

import { getCatalogTaxonomy } from '../taxonomyApi';

describe('getCatalogTaxonomy', () => {
  it('fetches public catalog taxonomy with optional market_category and education_level filters', async () => {
    const payload = {
      market_categories: [{ id: 1, code: 'EDUCATION', name: 'Pendidikan', description: '', display_order: 1, is_active: true }],
      education_levels: [{ id: 1, code: 'SMA', name: 'SMA / MA / SMK', description: '', market_category: 1, market_category_code: 'EDUCATION', display_order: 3, is_active: true }],
      exam_categories: [{ id: 1, code: 'TKA', name: 'Tes Kemampuan Akademik', description: '', market_category: 1, market_category_code: 'EDUCATION', education_levels: [1], display_order: 1, is_active: true }],
      exam_types: [{ id: 1, code: 'TRYOUT', name: 'Tryout', description: '', display_order: 1, is_active: true }],
    };

    const getSpy = vi.spyOn(api, 'get').mockResolvedValueOnce({ data: payload } as never);

    const result = await getCatalogTaxonomy({
      market_category: 'EDUCATION',
      education_level: 'SMA',
    });

    expect(getSpy).toHaveBeenCalledWith('/catalog/taxonomy/', {
      params: { market_category: 'EDUCATION', education_level: 'SMA' },
    });
    expect(result.exam_categories[0].code).toBe('TKA');
    getSpy.mockRestore();
  });
});
