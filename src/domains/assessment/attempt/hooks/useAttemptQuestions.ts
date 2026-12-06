import { useQuery } from '@tanstack/react-query';

import { getAttemptQuestions } from '../api/attemptApi';

export function useAttemptQuestions(attemptId: number) {
  return useQuery({
    queryKey: ['attempt-questions', attemptId],
    queryFn: () => getAttemptQuestions(attemptId),
    enabled: Boolean(attemptId),
  });
}
