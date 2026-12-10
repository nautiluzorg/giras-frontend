import { useMutation } from '@tanstack/react-query';

import { startAttempt } from '../api/attemptApi';
import type { StartAttemptOptions } from '../types/attempt.types';

export type StartAttemptInput =
  | number
  | ({ examId: number } & StartAttemptOptions);

export function useStartAttempt() {
  return useMutation({
    mutationFn: (input: StartAttemptInput) => {
      if (typeof input === 'number') {
        return startAttempt(input);
      }
      const { examId, ...options } = input;
      return startAttempt(examId, options);
    },
  });
}