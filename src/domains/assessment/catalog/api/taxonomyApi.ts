import api from '@/core/api/axios';

export interface MarketCategoryItem {
  id: number;
  code: string;
  name: string;
  description: string;
  display_order: number;
  is_active: boolean;
}

export interface EducationLevelItem {
  id: number;
  code: string;
  name: string;
  description: string;
  market_category: number | null;
  market_category_code: string | null;
  display_order: number;
  is_active: boolean;
}

export interface ExamCategoryItem {
  id: number;
  code: string;
  name: string;
  description: string;
  market_category: number | null;
  market_category_code: string | null;
  education_levels: number[];
  display_order: number;
  is_active: boolean;
}

export interface ExamTypeItem {
  id: number;
  code: string;
  name: string;
  description: string;
  display_order: number;
  is_active: boolean;
}

export interface CatalogTaxonomyResponse {
  market_categories: MarketCategoryItem[];
  education_levels: EducationLevelItem[];
  exam_categories: ExamCategoryItem[];
  exam_types: ExamTypeItem[];
}

export interface CatalogTaxonomyQuery {
  market_category?: string;
  education_level?: string;
}

export async function getCatalogTaxonomy(
  params?: CatalogTaxonomyQuery,
): Promise<CatalogTaxonomyResponse> {
  const response = await api.get<CatalogTaxonomyResponse>('/catalog/taxonomy/', {
    params: params
      ? {
          ...(params.market_category ? { market_category: params.market_category } : {}),
          ...(params.education_level ? { education_level: params.education_level } : {}),
        }
      : undefined,
  });
  return response.data;
}
