import api from '@/core/api/axios';
import type { PaginatedResponse, PaginationParams } from '@/core/api/pagination';
import type { Exam } from '@/domains/assessment/exam/types/exam.types';
import type { QuestionIssueType, QuestionType } from '@/domains/assessment/attempt/types/attempt.types';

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

export type ExamProfile = string;

export interface QuestionMetadataItem {
  id: number;
  code: string;
  name: string;
}

export interface ExamPromptProfileItem {
  id: number;
  code: string;
  name: string;
  default_option_count: number;
  default_weighted_scoring: boolean;
  exam_category_id: number | null;
  education_level_id: number | null;
}

export interface QuestionMetadataResponse {
  categories: QuestionMetadataItem[];
  market_categories?: QuestionMetadataItem[];
  education_levels?: QuestionMetadataItem[];
  exam_types?: QuestionMetadataItem[];
  question_banks: QuestionMetadataItem[];
  prompt_profiles?: ExamPromptProfileItem[];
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

export interface QuestionAssetItem {
  id: number;
  organization: number | null;
  visibility: string;
  stimulus: number | null;
  question_version: number | null;
  asset_type: 'IMAGE' | 'AUDIO' | 'DOCUMENT';
  asset_type_label: string;
  title: string;
  file_url: string;
  mime_type: string;
  file_size_bytes: number;
  duration_seconds: number | null;
  max_plays: number;
  display_order: number;
  rights_owner: string;
  license_type: string;
  created_at: string;
}

export interface QuestionVersionOption {
  id: number;
  option_text: string;
  match_target?: string;
  media_url?: string;
  order: number;
  is_correct: boolean;
  option_score?: string | null;
  dimension_weights?: {
    dimension_id: number;
    dimension_code: string;
    dimension_name: string;
    framework_code: string;
    weight: string;
  }[];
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

export interface QuestionStatusHistoryItem {
  id: number;
  from_status: string;
  to_status: string;
  changed_by: number | null;
  comment: string;
  changed_at: string;
}

export interface ActiveRevisionUsage {
  revision_id: number;
  exam_id: number;
  exam_title: string;
  revision_number: number;
  item_id: number;
  question_order: number;
}

export interface QuestionVersionSummary {
  id: number;
  question: number;
  question_code?: string;
  version_number: number;
  workflow_status: WorkflowStatus;
  canonical_status?: string;
  question_text: string;
  question_type: QuestionType;
  difficulty: string;
  language: string;
  is_ai_generated: boolean;
  subject?: number | null;
  topic?: number | null;
  option_count: number;
  created_at: string;
  approved_at: string | null;
  published_at: string | null;
}

export interface QuestionVersionDetail extends Omit<QuestionVersionSummary, 'option_count'> {
  media_url?: string;
  stimulus?: number | null;
  explanation: string;
  expected_answer_text?: string;
  numerical_tolerance?: string | null;
  estimated_time_seconds?: number | null;
  valid_until?: string | null;
  revision_reason: string;
  category?: number | null;
  education_level?: number | null;
  subtopic?: number | null;
  cognitive_level?: number | null;
  knowledge_dimension?: number | null;
  source?: number | null;
  author?: number | null;
  competencies?: number[];
  learning_objectives?: number[];
  learning_indicators?: number[];
  tags?: number[];
  updated_at?: string;
  options: QuestionVersionOption[];
  assets?: QuestionAssetItem[];
  reviews: QuestionReview[];
  status_history?: QuestionStatusHistoryItem[];
  open_issue_count?: number;
  is_used_in_active_revision?: boolean;
  active_revision_usages?: ActiveRevisionUsage[];
}

export type QuestionIssueReportStatus = 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED';

export interface QuestionIssueReport {
  id: number;
  question: number;
  question_code: string;
  question_version: number;
  version_number: number;
  version_workflow_status: WorkflowStatus;
  assessment_item: number | null;
  attempt: number | null;
  reported_by: number | null;
  reported_by_username: string | null;
  issue_type: QuestionIssueType;
  issue_type_label: string;
  description: string;
  report_status: QuestionIssueReportStatus;
  report_status_label: string;
  resolution_notes: string;
  resolved_by: number | null;
  resolved_by_username: string | null;
  resolved_at: string | null;
  is_used_in_active_revision: boolean;
  active_revision_usages: ActiveRevisionUsage[];
  created_at: string;
  updated_at: string;
}

export interface QuestionIssueReportResolutionResponse {
  report: QuestionIssueReport;
  version_retired: boolean;
  active_revision_usages: ActiveRevisionUsage[];
}

export interface MasterSubjectItem {
  id: number;
  code: string;
  name: string;
  description?: string;
  is_active: boolean;
}

export interface MasterTopicItem {
  id: number;
  subject: number;
  subject_code?: string;
  subject_name?: string;
  code: string;
  name: string;
  description?: string;
  is_active: boolean;
}

export interface MasterQuestionSourceItem {
  id: number;
  source_type: string;
  source_type_label?: string;
  name: string;
  rights_owner?: string;
  license_type?: string;
  citation?: string;
}

export interface BlueprintRuleItem {
  id: number;
  blueprint: number;
  subject: number | null;
  subject_name: string | null;
  topic: number | null;
  topic_name: string | null;
  competency: number | null;
  competency_code: string | null;
  cognitive_level: number | null;
  cognitive_level_code: string | null;
  difficulty_code: string;
  question_type: string;
  section_code: string;
  section_name: string;
  quantity: number;
  weight: string;
  selection_strategy: string;
}

export interface AuditLogItem {
  id: number;
  actor_id: number | null;
  actor_username: string | null;
  action: string;
  action_label: string;
  target_type: string;
  target_id: string;
  summary: string;
  before_data: Record<string, unknown>;
  after_data: Record<string, unknown>;
  ip_address: string | null;
  request_id: string;
  created_at: string;
}

export type ExamSessionStatus = 'SCHEDULED' | 'OPEN' | 'CLOSED' | 'CANCELLED';

export interface ExamSessionItem {
  id: number;
  exam: number;
  title: string;
  code: string;
  access_token?: string;
  requires_token: boolean;
  starts_at: string | null;
  ends_at: string | null;
  max_participants: number;
  session_status: ExamSessionStatus;
  session_status_label: string;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export interface ExamSessionPayload {
  title: string;
  code: string;
  access_token?: string;
  starts_at?: string | null;
  ends_at?: string | null;
  max_participants?: number;
  session_status?: ExamSessionStatus;
}

export interface AssessmentBlueprintItem {
  id: number;
  code: string;
  name: string;
  version_label: string;
  regulation_reference: string;
  description: string;
  category: number | null;
  category_code: string | null;
  category_name: string | null;
  is_active: boolean;
  rules: BlueprintRuleItem[];
  created_at: string;
  updated_at: string;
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
  code?: string;
  question_text: string;
  media_url?: string;
  question_type: QuestionType;
  difficulty?: Difficulty;
  explanation?: string;
  expected_answer_text?: string;
  numerical_tolerance?: string | number | null;
  estimated_time_seconds?: number | null;
  valid_until?: string | null;
  category_id?: number | null;
  education_level_id?: number | null;
  subject_id?: number | null;
  topic_id?: number | null;
  source_id?: number | null;
  options?: {
    option_text: string;
    match_target?: string;
    media_url?: string;
    is_correct: boolean;
    option_score?: string | number | null;
  }[];
}): Promise<QuestionVersionDetail> {
  const res = await api.post<QuestionVersionDetail>('/questions/', payload);
  return res.data;
}

export async function listQuestionIssueReports(
  params?: PaginationParams & {
    report_status?: string;
    issue_type?: string;
    question_version_id?: number;
    question_id?: number;
    in_active_revision?: boolean;
  },
): Promise<PaginatedResponse<QuestionIssueReport>> {
  const res = await api.get<PaginatedResponse<QuestionIssueReport>>('/questions/issues/', {
    params,
  });
  return res.data;
}

export async function updateQuestionIssueReport(
  reportId: number,
  payload: {
    report_status: QuestionIssueReportStatus;
    resolution_notes?: string;
    retire_version?: boolean;
  },
): Promise<QuestionIssueReportResolutionResponse> {
  const res = await api.patch<QuestionIssueReportResolutionResponse>(
    `/questions/issues/${reportId}/`,
    payload,
  );
  return res.data;
}

export async function listMasterSubjects(
  params?: PaginationParams & { is_active?: boolean },
): Promise<PaginatedResponse<MasterSubjectItem>> {
  const res = await api.get<PaginatedResponse<MasterSubjectItem>>('/master/subjects/', {
    params,
  });
  return res.data;
}

export async function listMasterTopics(
  params?: PaginationParams & { subject_id?: number; is_active?: boolean },
): Promise<PaginatedResponse<MasterTopicItem>> {
  const res = await api.get<PaginatedResponse<MasterTopicItem>>('/master/topics/', {
    params,
  });
  return res.data;
}

export async function listMasterSources(
  params?: PaginationParams,
): Promise<PaginatedResponse<MasterQuestionSourceItem>> {
  const res = await api.get<PaginatedResponse<MasterQuestionSourceItem>>('/master/sources/', {
    params,
  });
  return res.data;
}

export async function listExamBlueprints(
  params?: PaginationParams & { category_id?: number; is_active?: boolean },
): Promise<PaginatedResponse<AssessmentBlueprintItem>> {
  const res = await api.get<PaginatedResponse<AssessmentBlueprintItem>>('/exams/blueprints/', {
    params,
  });
  return res.data;
}

export async function listAdminAuditLogs(
  params?: PaginationParams & {
    action?: string;
    target_type?: string;
    target_id?: string;
    actor_id?: number;
  },
): Promise<PaginatedResponse<AuditLogItem>> {
  const res = await api.get<PaginatedResponse<AuditLogItem>>('/admin/audit-logs/', {
    params,
  });
  return res.data;
}

export async function listExamSessions(examId: number): Promise<ExamSessionItem[]> {
  const res = await api.get<ExamSessionItem[]>(`/exams/${examId}/sessions/`);
  return res.data;
}

export async function createExamSession(
  examId: number,
  payload: ExamSessionPayload,
): Promise<ExamSessionItem> {
  const res = await api.post<ExamSessionItem>(`/exams/${examId}/sessions/`, payload);
  return res.data;
}

export async function updateExamSession(
  sessionId: number,
  payload: Partial<ExamSessionPayload>,
): Promise<ExamSessionItem> {
  const res = await api.patch<ExamSessionItem>(`/exams/sessions/${sessionId}/`, payload);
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
  description?: string;
  instructions?: string;
  duration: number;
  is_active?: boolean;
  navigation_mode?: 'FREE' | 'LINEAR_LOCKED_SECTION';
  scaling_config?: Record<string, unknown>;
  category?: number | null;
  market_category?: number | null;
  education_level?: number | null;
  exam_type?: number | null;
  assessment_status?: string;
  disclaimer_text?: string;
  access_token?: string;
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

export async function uploadQuestionAsset(payload: {
  file: File;
  asset_type?: 'IMAGE' | 'AUDIO' | 'DOCUMENT';
  question_version_id?: number;
  stimulus_id?: number;
  title?: string;
  max_plays?: number;
  duration_seconds?: number | null;
  rights_owner?: string;
  license_type?: string;
  orgId?: number;
}): Promise<QuestionAssetItem> {
  const formData = new FormData();
  formData.append('file', payload.file);
  if (payload.asset_type) formData.append('asset_type', payload.asset_type);
  if (payload.question_version_id) {
    formData.append('question_version_id', String(payload.question_version_id));
  }
  if (payload.stimulus_id) formData.append('stimulus_id', String(payload.stimulus_id));
  if (payload.title) formData.append('title', payload.title);
  if (payload.max_plays !== undefined) formData.append('max_plays', String(payload.max_plays));
  if (payload.duration_seconds != null) {
    formData.append('duration_seconds', String(payload.duration_seconds));
  }
  if (payload.rights_owner) formData.append('rights_owner', payload.rights_owner);
  if (payload.license_type) formData.append('license_type', payload.license_type);

  const endpoint = payload.orgId
    ? `/organizations/${payload.orgId}/assets/`
    : '/questions/assets/';
  const res = await api.post<QuestionAssetItem>(endpoint, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function deleteQuestionAsset(assetId: number, orgId?: number): Promise<void> {
  const endpoint = orgId
    ? `/organizations/${orgId}/assets/${assetId}/`
    : `/questions/assets/${assetId}/`;
  await api.delete(endpoint);
}
