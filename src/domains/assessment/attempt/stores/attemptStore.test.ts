import { beforeEach, describe, expect, it } from 'vitest';

import type { AttemptQuestionSnapshot } from '../types/attempt.types';

import { hasAnswerValue, useAttemptStore } from './attemptStore';

const sampleQuestions: AttemptQuestionSnapshot[] = [
  {
    id: 10,
    question_text: 'Soal 1',
    question_type: 'SINGLE_CHOICE',
    order: 1,
    weight: '5.000',
    options: [
      { id: 100, option_text: 'A', order: 1 },
      { id: 101, option_text: 'B', order: 2 },
    ],
    saved_response: {
      id: 1,
      selected_option_id: 100,
      selected_option_ids: [],
      answer_text: '',
      is_marked_for_review: true,
      answered_at: '2026-12-08T00:00:00Z',
    },
  },
  {
    id: 11,
    question_text: 'Soal 2',
    question_type: 'NUMERICAL',
    order: 2,
    weight: '5.000',
    options: [],
    saved_response: null,
  },
];

describe('useAttemptStore', () => {
  beforeEach(() => {
    useAttemptStore.getState().resetAttempt();
  });

  it('hydrates server snapshot including is_marked_for_review and applies non-destructive pending overrides', () => {
    useAttemptStore.getState().hydrateAnswers(sampleQuestions, {
      10: { item_id: 10, is_marked_for_review: false },
      11: { item_id: 11, answer_text: '210', is_marked_for_review: true },
    });

    const state = useAttemptStore.getState();
    // Partial review override must NOT wipe existing server answer on item 10
    expect(state.answers[10].selectedOptionId).toBe(100);
    expect(state.isQuestionMarkedForReview(10)).toBe(false);
    expect(state.answers[11].answerText).toBe('210');
    expect(state.isQuestionMarkedForReview(11)).toBe(true);
    expect(state.getAnsweredCount()).toBe(2);
  });

  it('hydrates markedForReview from server saved_response when no pending override exists', () => {
    useAttemptStore.getState().hydrateAnswers(sampleQuestions);

    expect(useAttemptStore.getState().isQuestionMarkedForReview(10)).toBe(true);
    expect(useAttemptStore.getState().isQuestionMarkedForReview(11)).toBe(false);
  });

  it('tracks multi-select answers and mark-for-review toggles cleanly', () => {
    const store = useAttemptStore.getState();
    store.setMultiAnswer(20, [1, 3]);
    expect(hasAnswerValue(useAttemptStore.getState().answers[20])).toBe(true);

    store.setMultiAnswer(20, []);
    expect(hasAnswerValue(useAttemptStore.getState().answers[20])).toBe(false);

    store.toggleMarkForReview(20);
    expect(useAttemptStore.getState().isQuestionMarkedForReview(20)).toBe(true);
    store.toggleMarkForReview(20);
    expect(useAttemptStore.getState().isQuestionMarkedForReview(20)).toBe(false);
  });
});
