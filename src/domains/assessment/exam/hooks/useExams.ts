import { useQuery } from '@tanstack/react-query';

import { getExams, type ExamListFilters } from '../api/examApi';

export function useExams(filters?: string | ExamListFilters) {
  const normalized: ExamListFilters =
    typeof filters === 'string' ? { category: filters || undefined } : (filters ?? {});
  const key = [
    'exams',
    normalized.category ?? 'ALL',
    normalized.education_level ?? 'ALL',
    normalized.market_category ?? 'ALL',
    normalized.exam_type ?? 'ALL',
  ];

  return useQuery({
    queryKey: key,
    queryFn: () => getExams(filters),
  });
}
