import api from '@/core/api/axios';
import type { PaginatedResponse, PaginationParams } from '@/core/api/pagination';
import type { Exam } from '@/domains/assessment/exam/types/exam.types';
import type { QuestionType } from '@/domains/assessment/attempt/types/attempt.types';

export type WorkflowStatus =
  | 'LEGACY_IMPORTED'
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'REVISION_REQUIRED'
  | 'APPROVED'
  | 'PUBLISHED'
  | 'RETIRED';

export type Difficulty = 'VERY_EASY' | 'EASY' | 'MEDIUM' | 'HARD' | 'VERY_HARD';

export type ReviewDecision = 'COMMENTED' | 'REVISION_REQUIRED' | 'APPROVED' | 'REJECTED';

export type ExamProfile =
  | ''
  | 'CPNS_TWK'
  | 'CPNS_TIU'
  | 'CPNS_TKP'
  | 'UTBK_SNBT'
  | 'KEDINASAN'
  | 'SEKOLAH_SD'
  | 'SEKOLAH_SMP'
  | 'SEKOLAH_SMA';

export interface QuestionMetadataItem {
  id: number;
  code: string;
  name: string;
}

export interface QuestionMetadataResponse {
  categories: QuestionMetadataItem[];
  question_banks: QuestionMetadataItem[];
  ai_configured: boolean;
  ai_model: string;
}

export interface AIGenerationCandidate {
  id: number;
  candidate_number: number;
  status: 'GENERATED' | 'VALIDATED' | 'IMPORTED' | 'REJECTED';
  normalized_payload: {
    question_text?: string;
    question_type?: string;
    difficulty?: string;
    explanation?: string;
    expected_answer_text?: string;
    options?: {
      option_text: string;
      order: number;
      is_correct: boolean;
      option_score?: number | null;
    }[];
  };
  validation_errors: string[];
  question_version: number | null;
  imported_at: string | null;
  created_at: string;
}

export interface AIGenerationRun {
  id: number;
  provider: string;
  model_name: string;
  prompt_template_version: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  candidate_count: number;
  error_message: string;
  created_at: string;
  completed_at: string | null;
  candidates: AIGenerationCandidate[];
}

export interface AIGenerationPayload {
  subject: string;
  topic: string;
  quantity: number;
  question_type: QuestionType;
  difficulty: Difficulty;
  language: string;
  option_count?: number;
  weighted_scoring?: boolean;
  use_katex?: boolean;
  exam_profile?: ExamProfile;
  category_id?: number | null;
  question_bank_id?: number | null;
  competency?: string;
  learning_objective?: string;
  additional_instruction?: string;
  async_mode?: boolean;
}

export interface QuestionVersionOption {
  id: number;
  option_text: string;
  order: number;
  is_correct: boolean;
}

export interface QuestionReview {
  id: number;
  reviewer: number;
  decision: ReviewDecision;
  comments: string;
  content_accuracy_score: number | null;
  answer_key_accuracy_score: number | null;
  reviewed_at: string;
}

export interface QuestionVersionSummary {
  id: number;
  question: number;
  version_number: number;
  workflow_status: WorkflowStatus;
  question_text: string;
  question_type: QuestionType;
  difficulty: string;
  language: string;
  is_ai_generated: boolean;
  option_count: number;
  created_at: string;
  approved_at: string | null;
  published_at: string | null;
}

export interface QuestionVersionDetail extends Omit<QuestionVersionSummary, 'option_count'> {
  explanation: string;
  revision_reason: string;
  options: QuestionVersionOption[];
  reviews: QuestionReview[];
}

export interface AssessmentRevision {
  id: number;
  exam: number;
  blueprint: number | null;
  revision_number: number;
  status: 'LEGACY_IMPORTED' | 'DRAFT' | 'PUBLISHED' | 'RETIRED';
  item_count: number;
  created_at: string;
  published_at: string | null;
}

export interface CTTAnalysisRun {
  id: number;
  revision: number;
  status: 'DRAFT' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  sample_size: number;
  methodology: string;
  error_message: string;
  completed_at: string | null;
  reliability: {
    method: string;
    coefficient: string | null;
    item_count: number;
    response_count: number;
  } | null;
  item_statistics: {
    id: number;
    item: number;
    question_order: number;
    valid_responses: number;
    correct_responses: number;
    incorrect_responses: number;
    omitted_responses: number;
    facility_index: string | null;
    point_biserial: string | null;
  }[];
  distractor_statistics: {
    id: number;
    item_id: number;
    option: number;
    option_order: number;
    is_correct_snapshot: boolean;
    selection_count: number;
    selection_rate: string | null;
  }[];
}

export async function getQuestionMetadata(): Promise<QuestionMetadataResponse> {
  const res = await api.get<QuestionMetadataResponse>('/questions/metadata/');
  return res.data;
}

export async function createAIGeneration(payload: AIGenerationPayload): Promise<AIGenerationRun> {
  const res = await api.post<AIGenerationRun>('/questions/ai-generation/', payload);
  return res.data;
}

export async function getAIGenerationRun(runId: number): Promise<AIGenerationRun> {
  const res = await api.get<AIGenerationRun>(`/questions/ai-generation/${runId}/`);
  return res.data;
}

export async function listQuestionVersions(
  params?: PaginationParams & {
    workflow_status?: string;
    is_ai_generated?: boolean;
    category_id?: number;
  },
): Promise<PaginatedResponse<QuestionVersionSummary>> {
  const res = await api.get<PaginatedResponse<QuestionVersionSummary>>('/questions/versions/', {
    params,
  });
  return res.data;
}

export async function getQuestionVersion(versionId: number): Promise<QuestionVersionDetail> {
  const res = await api.get<QuestionVersionDetail>(`/questions/versions/${versionId}/`);
  return res.data;
}

export async function createManualQuestion(payload: {
  question_text: string;
  media_url?: string;
  question_type: QuestionType;
  difficulty?: Difficulty;
  explanation?: string;
  options?: { option_text: string; is_correct: boolean }[];
}): Promise<QuestionVersionDetail> {
  const res = await api.post<QuestionVersionDetail>('/questions/', payload);
  return res.data;
}

export interface UploadedMediaResult {
  url: string;
  path: string;
  width: number;
  height: number;
  size_bytes: number;
  format: string;
}

export async function uploadQuestionImage(file: File): Promise<UploadedMediaResult> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post<UploadedMediaResult>('/questions/media/upload/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function branchQuestionVersion(
  questionId: number,
  revision_reason: string,
): Promise<QuestionVersionDetail> {
  const res = await api.post<QuestionVersionDetail>(`/questions/${questionId}/versions/`, {
    revision_reason,
  });
  return res.data;
}

export async function submitVersionForReview(
  versionId: number,
  comment = '',
): Promise<QuestionVersionDetail> {
  const res = await api.post<QuestionVersionDetail>(
    `/questions/versions/${versionId}/submit-review/`,
    { comment },
  );
  return res.data;
}

export async function reviewQuestionVersion(
  versionId: number,
  payload: {
    decision: ReviewDecision;
    comments?: string;
    content_accuracy_score?: number | null;
    answer_key_accuracy_score?: number | null;
    reference_verified?: boolean;
  },
): Promise<{ review: QuestionReview; version: QuestionVersionDetail }> {
  const res = await api.post<{ review: QuestionReview; version: QuestionVersionDetail }>(
    `/questions/versions/${versionId}/reviews/`,
    payload,
  );
  return res.data;
}

export async function publishQuestionVersion(
  versionId: number,
  comment = '',
): Promise<QuestionVersionDetail> {
  const res = await api.post<QuestionVersionDetail>(
    `/questions/versions/${versionId}/publish/`,
    { comment },
  );
  return res.data;
}

export async function retireQuestionVersion(
  versionId: number,
  comment = '',
): Promise<QuestionVersionDetail> {
  const res = await api.post<QuestionVersionDetail>(
    `/questions/versions/${versionId}/retire/`,
    { comment },
  );
  return res.data;
}

export async function createExam(payload: {
  title: string;
  duration: number;
  is_active?: boolean;
  require_fullscreen?: boolean;
  disable_copy_paste?: boolean;
  max_violations?: number;
  auto_submit_on_violation?: boolean;
}): Promise<Exam> {
  const res = await api.post<Exam>('/exams/', payload);
  return res.data;
}

export async function listExamRevisions(examId: number): Promise<AssessmentRevision[]> {
  const res = await api.get<AssessmentRevision[]>(`/exams/${examId}/revisions/`);
  return res.data;
}

export async function createExamRevision(
  examId: number,
  payload: { blueprint_id?: number; seed?: number } = {},
): Promise<AssessmentRevision> {
  const res = await api.post<AssessmentRevision>(`/exams/${examId}/revisions/`, payload);
  return res.data;
}

export async function publishExamRevision(
  revisionId: number,
  items?: { question_version_id: number; weight?: string }[],
): Promise<AssessmentRevision> {
  const res = await api.post<AssessmentRevision>(
    `/exams/revisions/${revisionId}/publish/`,
    items ? { items } : {},
  );
  return res.data;
}

export async function createCTTAnalysisRun(revisionId: number): Promise<CTTAnalysisRun> {
  const res = await api.post<CTTAnalysisRun>(
    `/attempts/revisions/${revisionId}/analysis-runs/`,
    {},
  );
  return res.data;
}

export interface BulkImportRowError {
  row: number;
  message: string;
}

export interface BulkImportResult {
  total_rows: number;
  valid_rows: number;
  created_count: number;
  failed_count: number;
  workflow_status: WorkflowStatus;
  dry_run: boolean;
  created_version_ids: number[];
  errors: BulkImportRowError[];
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(url);
}

export async function downloadQuestionImportTemplate(): Promise<void> {
  const res = await api.get<Blob>('/questions/import/template/', { responseType: 'blob' });
  triggerBlobDownload(res.data, 'giras_template_import_soal.csv');
}

export async function importQuestionsFile(
  file: File,
  options?: { auto_publish?: boolean; dry_run?: boolean },
): Promise<BulkImportResult> {
  const formData = new FormData();
  formData.append('file', file);
  if (options?.auto_publish) {
    formData.append('auto_publish', 'true');
  }
  if (options?.dry_run) {
    formData.append('dry_run', 'true');
  }
  const res = await api.post<BulkImportResult>('/questions/import/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function downloadExamScoresCsv(
  examId: number,
  examTitle: string,
  revisionId?: number,
): Promise<void> {
  const res = await api.get<Blob>(`/attempts/exams/${examId}/export-csv/`, {
    params: revisionId ? { revision_id: revisionId } : undefined,
    responseType: 'blob',
  });
  const slug = examTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
  triggerBlobDownload(res.data, `rekap_nilai_${slug || `exam-${examId}`}.csv`);
}
