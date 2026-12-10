import { useQuery } from '@tanstack/react-query';

import { getExams, type ExamListFilters } from '../api/examApi';

export function useExams(filters?: string | ExamListFilters) {
  const key =
    typeof filters === 'string'
      ? ['exams', filters || 'ALL']
      : [
          'exams',
          filters?.category ?? 'ALL',
          filters?.education_level ?? 'ALL',
          filters?.market_category ?? 'ALL',
          filters?.exam_type ?? 'ALL',
        ];

  return useQuery({
    queryKey: key,
    queryFn: () => getExams(filters),
  });
}
