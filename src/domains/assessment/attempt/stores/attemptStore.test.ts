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

  it('tracks MATCHING answers and hydrates server + offline pending matching_answers', () => {
    const matchingQuestion: AttemptQuestionSnapshot = {
      id: 30,
      question_text: 'Jodohkan istilah berikut',
      question_type: 'MATCHING',
      order: 3,
      weight: '10.000',
      options: [
        { id: 301, option_text: 'HTTP', order: 1 },
        { id: 302, option_text: 'SQL', order: 2 },
      ],
      matching_targets: ['Protokol Web', 'Bahasa Query'],
      saved_response: {
        id: 3,
        selected_option_id: null,
        selected_option_ids: [],
        answer_text: '',
        matching_answers: { '301': 'Protokol Web' },
        is_marked_for_review: false,
        answered_at: '2026-12-12T00:00:00Z',
      },
    };

    const store = useAttemptStore.getState();
    store.hydrateAnswers([matchingQuestion], {
      30: {
        item_id: 30,
        matching_answers: { '301': 'Protokol Web', '302': 'Bahasa Query' },
      },
    });

    expect(useAttemptStore.getState().answers[30].matchingAnswers).toEqual({
      '301': 'Protokol Web',
      '302': 'Bahasa Query',
    });
    expect(hasAnswerValue(useAttemptStore.getState().answers[30])).toBe(true);
    expect(useAttemptStore.getState().getAnsweredCount()).toBe(1);

    // Clearing all matching targets marks question as unanswered
    store.setMatchingAnswer(30, {});
    expect(useAttemptStore.getState().answers[30].matchingAnswers).toEqual({});
    expect(hasAnswerValue(useAttemptStore.getState().answers[30])).toBe(false);

    // Whitespace-only matching value also counts as unanswered
    store.setMatchingAnswer(30, { '301': '   ' });
    expect(hasAnswerValue(useAttemptStore.getState().answers[30])).toBe(false);

    // Selecting one pair restores answered state
    store.setMatchingAnswer(30, { '302': 'Bahasa Query' });
    expect(useAttemptStore.getState().answers[30].matchingAnswers).toEqual({
      '302': 'Bahasa Query',
    });
    expect(hasAnswerValue(useAttemptStore.getState().answers[30])).toBe(true);
  });
});
