import { create } from 'zustand';

import type {
  AttemptQuestionSnapshot,
  SaveAttemptResponsePayload,
} from '../types/attempt.types';

export interface LocalAnswerValue {
  selectedOptionId?: number | null;
  selectedOptionIds?: number[];
  answerText?: string;
  matchingAnswers?: Record<string, string>;
}

export function hasAnswerValue(value: LocalAnswerValue | undefined): boolean {
  if (!value) return false;
  if (value.selectedOptionId != null) return true;
  if (value.selectedOptionIds && value.selectedOptionIds.length > 0) return true;
  if (value.answerText && value.answerText.trim().length > 0) return true;
  if (
    value.matchingAnswers &&
    Object.values(value.matchingAnswers).some((target) => target.trim().length > 0)
  ) {
    return true;
  }
  return false;
}

interface AttemptState {
  currentPage: number;
  currentQuestionIndex: number;
  questionsPerPage: number;
  answers: Record<number, LocalAnswerValue>;
  markedForReview: Record<number, boolean>;
  setCurrentPage: (page: number) => void;
  setCurrentQuestionIndex: (index: number) => void;
  goToQuestion: (questionIndex: number) => void;
  setQuestionsPerPage: (count: number) => void;
  resetAttempt: () => void;
  hydrateAnswers: (
    questions: AttemptQuestionSnapshot[],
    pendingOverrides?: Record<number, SaveAttemptResponsePayload>,
  ) => void;
  nextPage: (totalQuestions: number) => void;
  previousPage: () => void;
  nextQuestion: (totalQuestions: number) => void;
  previousQuestion: () => void;
  setAnswer: (questionId: number, optionId: number) => void;
  setMultiAnswer: (questionId: number, optionIds: number[]) => void;
  setTextAnswer: (questionId: number, text: string) => void;
  setMatchingAnswer: (questionId: number, matchingAnswers: Record<string, string>) => void;
  toggleMarkForReview: (questionId: number) => void;
  isQuestionAnswered: (questionId: number) => boolean;
  isQuestionMarkedForReview: (questionId: number) => boolean;
  getAnsweredCount: () => number;
  getMarkedForReviewCount: () => number;
}

export const useAttemptStore = create<AttemptState>((set, get) => ({
  currentPage: 0,
  currentQuestionIndex: 0,
  questionsPerPage: 5,
  answers: {},
  markedForReview: {},

  setCurrentPage: (page) =>
    set((state) => ({
      currentPage: page,
      currentQuestionIndex: page * state.questionsPerPage,
    })),

  setCurrentQuestionIndex: (index) =>
    set((state) => ({
      currentQuestionIndex: index,
      currentPage: Math.floor(index / state.questionsPerPage),
    })),

  goToQuestion: (questionIndex) =>
    set((state) => ({
      currentQuestionIndex: questionIndex,
      currentPage: Math.floor(questionIndex / state.questionsPerPage),
    })),

  setQuestionsPerPage: (count) =>
    set({
      questionsPerPage: count,
      currentPage: 0,
      currentQuestionIndex: 0,
    }),

  resetAttempt: () =>
    set({
      currentPage: 0,
      currentQuestionIndex: 0,
      answers: {},
      markedForReview: {},
    }),

  hydrateAnswers: (questions, pendingOverrides) =>
    set(() => {
      const nextAnswers: Record<number, LocalAnswerValue> = {};
      const nextMarked: Record<number, boolean> = {};
      for (const q of questions) {
        if (q.saved_response) {
          nextAnswers[q.id] = {
            selectedOptionId: q.saved_response.selected_option_id,
            selectedOptionIds: q.saved_response.selected_option_ids ?? [],
            answerText: q.saved_response.answer_text ?? '',
            matchingAnswers: q.saved_response.matching_answers ?? {},
          };
          if (q.saved_response.is_marked_for_review === true) {
            nextMarked[q.id] = true;
          }
        }
      }
      if (pendingOverrides) {
        for (const payload of Object.values(pendingOverrides)) {
          const hasAnswerOverride =
            'selected_option_id' in payload ||
            'selected_option_ids' in payload ||
            'answer_text' in payload ||
            'matching_answers' in payload;
          if (hasAnswerOverride) {
            const existing = nextAnswers[payload.item_id];
            nextAnswers[payload.item_id] = {
              selectedOptionId:
                'selected_option_id' in payload
                  ? (payload.selected_option_id ?? null)
                  : (existing?.selectedOptionId ?? null),
              selectedOptionIds:
                'selected_option_ids' in payload
                  ? (payload.selected_option_ids ?? [])
                  : (existing?.selectedOptionIds ?? []),
              answerText:
                'answer_text' in payload
                  ? (payload.answer_text ?? '')
                  : (existing?.answerText ?? ''),
              matchingAnswers:
                'matching_answers' in payload
                  ? (payload.matching_answers ?? {})
                  : (existing?.matchingAnswers ?? {}),
            };
          }
          if (typeof payload.is_marked_for_review === 'boolean') {
            if (payload.is_marked_for_review) {
              nextMarked[payload.item_id] = true;
            } else {
              delete nextMarked[payload.item_id];
            }
          }
        }
      }
      return { answers: nextAnswers, markedForReview: nextMarked };
    }),

  nextPage: (totalQuestions) =>
    set((state) => {
      const totalPages = Math.ceil(totalQuestions / state.questionsPerPage);
      if (state.currentPage >= totalPages - 1) return state;
      const nextPage = state.currentPage + 1;
      return {
        currentPage: nextPage,
        currentQuestionIndex: nextPage * state.questionsPerPage,
      };
    }),

  previousPage: () =>
    set((state) => {
      if (state.currentPage === 0) return state;
      const previousPage = state.currentPage - 1;
      return {
        currentPage: previousPage,
        currentQuestionIndex: previousPage * state.questionsPerPage,
      };
    }),

  nextQuestion: (totalQuestions) =>
    set((state) => {
      if (state.currentQuestionIndex >= totalQuestions - 1) return state;
      const nextQuestionIndex = state.currentQuestionIndex + 1;
      return {
        currentQuestionIndex: nextQuestionIndex,
        currentPage: Math.floor(nextQuestionIndex / state.questionsPerPage),
      };
    }),

  previousQuestion: () =>
    set((state) => {
      if (state.currentQuestionIndex === 0) return state;
      const previousQuestionIndex = state.currentQuestionIndex - 1;
      return {
        currentQuestionIndex: previousQuestionIndex,
        currentPage: Math.floor(previousQuestionIndex / state.questionsPerPage),
      };
    }),

  setAnswer: (questionId, optionId) =>
    set((state) => ({
      answers: {
        ...state.answers,
        [questionId]: { selectedOptionId: optionId, selectedOptionIds: [], answerText: '' },
      },
    })),

  setMultiAnswer: (questionId, optionIds) =>
    set((state) => ({
      answers: {
        ...state.answers,
        [questionId]: { selectedOptionId: null, selectedOptionIds: optionIds, answerText: '' },
      },
    })),

  setTextAnswer: (questionId, text) =>
    set((state) => ({
      answers: {
        ...state.answers,
        [questionId]: { selectedOptionId: null, selectedOptionIds: [], answerText: text },
      },
    })),

  setMatchingAnswer: (questionId, matchingAnswers) =>
    set((state) => ({
      answers: {
        ...state.answers,
        [questionId]: {
          selectedOptionId: null,
          selectedOptionIds: [],
          answerText: '',
          matchingAnswers,
        },
      },
    })),

  toggleMarkForReview: (questionId) =>
    set((state) => {
      const isMarked = state.markedForReview[questionId] === true;
      const updatedMarks = { ...state.markedForReview };
      if (isMarked) {
        delete updatedMarks[questionId];
      } else {
        updatedMarks[questionId] = true;
      }
      return { markedForReview: updatedMarks };
    }),

  isQuestionAnswered: (questionId) => hasAnswerValue(get().answers[questionId]),

  isQuestionMarkedForReview: (questionId) => get().markedForReview[questionId] === true,

  getAnsweredCount: () =>
    Object.values(get().answers).filter((value) => hasAnswerValue(value)).length,

  getMarkedForReviewCount: () => Object.keys(get().markedForReview).length,
}));
