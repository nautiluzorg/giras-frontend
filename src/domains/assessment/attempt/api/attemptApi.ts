import api from '@/core/api/axios';

import type {
  Attempt,
  AttemptQuestionSnapshot,
  AttemptResultResponse,
  ExamProctoringSummaryItem,
  MyAttemptHistoryItem,
  ProctoringEventRecordResponse,
  ProctoringEventType,
  SaveAttemptResponsePayload,
  SavedAttemptResponseResult,
  SubmitAttemptResponse,
} from '../types/attempt.types';

export async function getMyAttemptHistory(): Promise<MyAttemptHistoryItem[]> {
  const response = await api.get<MyAttemptHistoryItem[]>('/attempts/me/');
  return response.data;
}

export async function getAttempt(attemptId: number): Promise<Attempt> {
  const response = await api.get<Attempt>(`/attempts/${attemptId}/`);
  return response.data;
}

export async function startAttempt(examId: number): Promise<Attempt> {
  const response = await api.post<Attempt>(`/attempts/exams/${examId}/start/`, {});
  return response.data;
}

export async function getAttemptQuestions(
  attemptId: number,
): Promise<AttemptQuestionSnapshot[]> {
  const response = await api.get<AttemptQuestionSnapshot[]>(
    `/attempts/${attemptId}/questions/`,
  );
  return response.data;
}

export async function saveAttemptResponse(
  attemptId: number,
  payload: SaveAttemptResponsePayload,
): Promise<SavedAttemptResponseResult> {
  const response = await api.put<SavedAttemptResponseResult>(
    `/attempts/${attemptId}/responses/`,
    payload,
  );
  return response.data;
}

export async function submitAttempt(
  attemptId: number,
): Promise<SubmitAttemptResponse> {
  const response = await api.post<SubmitAttemptResponse>(
    `/attempts/${attemptId}/submit/`,
    {},
  );
  return response.data;
}

export async function getAttemptResult(
  attemptId: number,
): Promise<AttemptResultResponse> {
  const response = await api.get<AttemptResultResponse>(
    `/attempts/${attemptId}/result/`,
  );
  return response.data;
}

export async function reportProctoringEvent(
  attemptId: number,
  payload: {
    event_type: ProctoringEventType;
    client_session_id?: string;
    metadata?: Record<string, unknown>;
  },
): Promise<ProctoringEventRecordResponse> {
  const response = await api.post<ProctoringEventRecordResponse>(
    `/attempts/${attemptId}/proctoring-events/`,
    payload,
  );
  return response.data;
}

export async function getExamProctoringSummary(
  examId: number,
): Promise<ExamProctoringSummaryItem[]> {
  const response = await api.get<ExamProctoringSummaryItem[]>(
    `/attempts/exams/${examId}/proctoring-summary/`,
  );
  return response.data;
}
