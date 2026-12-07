import { useQuery } from '@tanstack/react-query';

import { getExams } from '../api/examApi';

export function useExams(category?: string) {
  return useQuery({
    queryKey: ['exams', category ?? 'ALL'],
    queryFn: () => getExams(category),
  });
}
