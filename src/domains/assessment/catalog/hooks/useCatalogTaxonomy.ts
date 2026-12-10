import { useQuery } from '@tanstack/react-query';

import { getCatalogTaxonomy, type CatalogTaxonomyQuery } from '../api/taxonomyApi';

export function useCatalogTaxonomy(params?: CatalogTaxonomyQuery) {
  return useQuery({
    queryKey: [
      'catalog-taxonomy',
      params?.market_category ?? 'ALL',
      params?.education_level ?? 'ALL',
    ],
    queryFn: () => getCatalogTaxonomy(params),
    staleTime: 5 * 60 * 1000,
  });
}
