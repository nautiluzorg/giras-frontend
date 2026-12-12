import api from '@/core/api/axios';
import type { PaginatedResponse, PaginationParams } from '@/core/api/pagination';

import type {
  Attempt,
  AttemptAssetSnapshot,
  AttemptQuestionSnapshot,
  AttemptResultResponse,
  AttemptSectionAdvanceResponse,
  ExamProctoringSummaryItem,
  ExamScoreDistribution,
  MyAttemptHistoryItem,
  ParticipantDashboardSummary,
  ProctoringEventRecordResponse,
  ProctoringEventType,
  ReportQuestionIssuePayload,
  SaveAttemptResponsePayload,
  SavedAttemptResponseResult,
  StartAttemptOptions,
  SubmitAttemptResponse,
} from '../types/attempt.types';

export async function getParticipantDashboardSummary(): Promise<ParticipantDashboardSummary> {
  const response = await api.get<ParticipantDashboardSummary>('/attempts/dashboard-summary/');
  return response.data;
}

export async function getMyAttemptHistory(
  params?: PaginationParams & { status?: string },
): Promise<PaginatedResponse<MyAttemptHistoryItem>> {
  const response = await api.get<PaginatedResponse<MyAttemptHistoryItem>>('/attempts/me/', {
    params: {
      ...(params?.page ? { page: params.page } : {}),
      ...(params?.page_size ? { page_size: params.page_size } : {}),
      ...(params?.status ? { status: params.status } : {}),
      ...(params?.search ? { search: params.search } : {}),
    },
  });
  return response.data;
}

export async function getAttempt(attemptId: number): Promise<Attempt> {
  const response = await api.get<Attempt>(`/attempts/${attemptId}/`);
  return response.data;
}

export async function sendAttemptHeartbeat(attemptId: number): Promise<Attempt> {
  const response = await api.post<Attempt>(`/attempts/${attemptId}/heartbeat/`, {});
  return response.data;
}

export async function startAttempt(
  examId: number,
  options?: StartAttemptOptions,
): Promise<Attempt> {
  const body: Record<string, unknown> = {};
  if (options?.access_token?.trim()) {
    body.access_token = options.access_token.trim();
  }
  if (options?.session_id) {
    body.session_id = options.session_id;
  }
  if (options?.resume_if_active) {
    body.resume_if_active = true;
  }
  const response = await api.post<Attempt>(`/attempts/exams/${examId}/start/`, body);
  return response.data;
}

export async function reportQuestionIssue(
  payload: ReportQuestionIssuePayload,
): Promise<{ id: number; report_status: string }> {
  const response = await api.post<{ id: number; report_status: string }>(
    '/questions/issues/',
    payload,
  );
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
  params?: PaginationParams,
): Promise<PaginatedResponse<ExamProctoringSummaryItem>> {
  const response = await api.get<PaginatedResponse<ExamProctoringSummaryItem>>(
    `/attempts/exams/${examId}/proctoring-summary/`,
    {
      params: {
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.page_size ? { page_size: params.page_size } : {}),
        ...(params?.search ? { search: params.search } : {}),
      },
    },
  );
  return response.data;
}

export async function recordAttemptAssetPlay(
  attemptId: number,
  assetId: number,
): Promise<AttemptAssetSnapshot> {
  const response = await api.post<AttemptAssetSnapshot>(
    `/attempts/${attemptId}/assets/${assetId}/play/`,
    {},
  );
  return response.data;
}

export async function advanceAttemptSection(
  attemptId: number,
  sectionId: number,
): Promise<AttemptSectionAdvanceResponse> {
  const response = await api.post<AttemptSectionAdvanceResponse>(
    `/attempts/${attemptId}/sections/${sectionId}/advance/`,
    {},
  );
  return response.data;
}

export async function getExamScoreDistribution(
  examId: number,
  params?: { session_id?: number; bins?: number },
): Promise<ExamScoreDistribution> {
  const response = await api.get<ExamScoreDistribution>(
    `/attempts/exams/${examId}/score-distribution/`,
    { params },
  );
  return response.data;
}
