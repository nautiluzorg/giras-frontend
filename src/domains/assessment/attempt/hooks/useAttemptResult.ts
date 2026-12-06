import { useQuery } from '@tanstack/react-query';

import { getAttemptResult } from '../api/attemptApi';

export function useAttemptResult(attemptId: number) {
  return useQuery({
    queryKey: ['attempt-result', attemptId],
    queryFn: () => getAttemptResult(attemptId),
    enabled: Boolean(attemptId),
  });
}
