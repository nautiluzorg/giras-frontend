import api from '@/core/api/axios';
import type { PaginatedResponse, PaginationParams } from '@/core/api/pagination';

import type { Attempt } from '@/domains/assessment/attempt/types/attempt.types';

import type {
  ClassGroupMemberRecord,
  ClassGroupPayload,
  ClassGroupRecord,
  ClassGroupType,
  ExtendAttemptTimePayload,
  ForceSubmitAttemptPayload,
  GradingFilter,
  ManualGradePayload,
  MemberBulkImportResult,
  OrgAcademicReportResponse,
  OrgAssessmentRevisionRecord,
  OrgExamPayload,
  OrgExamRecord,
  OrgExamSessionPayload,
  OrgExamSessionRecord,
  OrgGradeResponseResult,
  OrgGradingQueueResponse,
  OrganizationBranchPayload,
  OrganizationBranchRecord,
  OrganizationCreatePayload,
  OrganizationMemberCreatePayload,
  OrganizationMemberRecord,
  OrganizationMemberUpdatePayload,
  OrganizationRecord,
  OrganizationSubscriptionPayload,
  OrganizationSubscriptionRecord,
  OrganizationUpdatePayload,
  OrgQuestionBankPayload,
  OrgQuestionBankRecord,
  OrgQuestionBulkImportResult,
  OrgQuestionCreatePayload,
  OrgQuestionVersionDetail,
  OrgQuestionVersionItem,
  OrgRankingEntry,
  OrgRole,
  OrgSessionStatus,
  OrgSessionType,
  OrgStudentReportResponse,
  OrgSubscriptionStatusResponse,
  OrgType,
  ProctorMonitorStatus,
  SessionMonitorResponse,
  SubscriptionPlanPayload,
  SubscriptionPlanRecord,
  SubscriptionStatus,
} from '../types/organization.types';

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

// ---------- Organizations ----------

export async function listOrganizations(
  params?: PaginationParams & {
    org_type?: OrgType | '';
    is_active?: boolean;
  },
): Promise<PaginatedResponse<OrganizationRecord>> {
  const response = await api.get<PaginatedResponse<OrganizationRecord>>('/organizations/', {
    params: {
      ...(params?.page ? { page: params.page } : {}),
      ...(params?.page_size ? { page_size: params.page_size } : {}),
      ...(params?.search ? { search: params.search } : {}),
      ...(params?.org_type ? { org_type: params.org_type } : {}),
      ...(params?.is_active !== undefined ? { is_active: params.is_active } : {}),
    },
  });
  return response.data;
}

export async function createOrganization(
  payload: OrganizationCreatePayload,
): Promise<OrganizationRecord> {
  const response = await api.post<OrganizationRecord>('/organizations/', payload);
  return response.data;
}

export async function getOrganization(orgId: number): Promise<OrganizationRecord> {
  const response = await api.get<OrganizationRecord>(`/organizations/${orgId}/`);
  return response.data;
}

export async function updateOrganization(
  orgId: number,
  payload: OrganizationUpdatePayload,
): Promise<OrganizationRecord> {
  const response = await api.patch<OrganizationRecord>(`/organizations/${orgId}/`, payload);
  return response.data;
}

// ---------- Branches ----------

export async function listOrgBranches(
  orgId: number,
  params?: PaginationParams & { is_active?: boolean },
): Promise<PaginatedResponse<OrganizationBranchRecord>> {
  const response = await api.get<PaginatedResponse<OrganizationBranchRecord>>(
    `/organizations/${orgId}/branches/`,
    {
      params: {
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.page_size ? { page_size: params.page_size } : {}),
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.is_active !== undefined ? { is_active: params.is_active } : {}),
      },
    },
  );
  return response.data;
}

export async function createOrgBranch(
  orgId: number,
  payload: OrganizationBranchPayload,
): Promise<OrganizationBranchRecord> {
  const response = await api.post<OrganizationBranchRecord>(
    `/organizations/${orgId}/branches/`,
    payload,
  );
  return response.data;
}

export async function updateOrgBranch(
  orgId: number,
  branchId: number,
  payload: Partial<OrganizationBranchPayload>,
): Promise<OrganizationBranchRecord> {
  const response = await api.patch<OrganizationBranchRecord>(
    `/organizations/${orgId}/branches/${branchId}/`,
    payload,
  );
  return response.data;
}

// ---------- Members & CSV Import ----------

export async function listOrgMembers(
  orgId: number,
  params?: PaginationParams & {
    role?: OrgRole | '';
    branch_id?: number | null;
    is_active?: boolean;
  },
): Promise<PaginatedResponse<OrganizationMemberRecord>> {
  const response = await api.get<PaginatedResponse<OrganizationMemberRecord>>(
    `/organizations/${orgId}/members/`,
    {
      params: {
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.page_size ? { page_size: params.page_size } : {}),
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.role ? { role: params.role } : {}),
        ...(params?.branch_id ? { branch_id: params.branch_id } : {}),
        ...(params?.is_active !== undefined ? { is_active: params.is_active } : {}),
      },
    },
  );
  return response.data;
}

export async function addOrgMember(
  orgId: number,
  payload: OrganizationMemberCreatePayload,
): Promise<OrganizationMemberRecord> {
  const response = await api.post<OrganizationMemberRecord>(
    `/organizations/${orgId}/members/`,
    payload,
  );
  return response.data;
}

export async function updateOrgMember(
  orgId: number,
  memberId: number,
  payload: OrganizationMemberUpdatePayload,
): Promise<OrganizationMemberRecord> {
  const response = await api.patch<OrganizationMemberRecord>(
    `/organizations/${orgId}/members/${memberId}/`,
    payload,
  );
  return response.data;
}

export async function downloadOrgMemberImportTemplate(orgId: number, orgCode?: string): Promise<void> {
  const response = await api.get<Blob>(`/organizations/${orgId}/members/import-template/`, {
    responseType: 'blob',
  });
  const suffix = orgCode ? orgCode.toLowerCase() : `org_${orgId}`;
  triggerBlobDownload(response.data, `template_import_anggota_${suffix}.csv`);
}

export async function bulkImportOrgMembers(
  orgId: number,
  file: File,
  options?: {
    default_role?: OrgRole;
    default_class_group_id?: number | null;
    dry_run?: boolean;
  },
): Promise<MemberBulkImportResult> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('default_role', options?.default_role ?? 'STUDENT');
  if (options?.default_class_group_id) {
    formData.append('default_class_group_id', String(options.default_class_group_id));
  }
  formData.append('dry_run', options?.dry_run ? 'true' : 'false');

  const response = await api.post<MemberBulkImportResult>(
    `/organizations/${orgId}/members/import/`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    },
  );
  return response.data;
}

// ---------- Classes & Class Members ----------

export async function listOrgClasses(
  orgId: number,
  params?: PaginationParams & {
    branch_id?: number | null;
    academic_year?: string;
    group_type?: ClassGroupType | '';
    is_active?: boolean;
  },
): Promise<PaginatedResponse<ClassGroupRecord>> {
  const response = await api.get<PaginatedResponse<ClassGroupRecord>>(
    `/organizations/${orgId}/classes/`,
    {
      params: {
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.page_size ? { page_size: params.page_size } : {}),
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.branch_id ? { branch_id: params.branch_id } : {}),
        ...(params?.academic_year ? { academic_year: params.academic_year } : {}),
        ...(params?.group_type ? { group_type: params.group_type } : {}),
        ...(params?.is_active !== undefined ? { is_active: params.is_active } : {}),
      },
    },
  );
  return response.data;
}

export async function createOrgClass(
  orgId: number,
  payload: ClassGroupPayload,
): Promise<ClassGroupRecord> {
  const response = await api.post<ClassGroupRecord>(`/organizations/${orgId}/classes/`, payload);
  return response.data;
}

export async function updateOrgClass(
  orgId: number,
  classId: number,
  payload: Partial<ClassGroupPayload>,
): Promise<ClassGroupRecord> {
  const response = await api.patch<ClassGroupRecord>(
    `/organizations/${orgId}/classes/${classId}/`,
    payload,
  );
  return response.data;
}

export async function listOrgClassMembers(
  orgId: number,
  classId: number,
  params?: PaginationParams,
): Promise<PaginatedResponse<ClassGroupMemberRecord>> {
  const response = await api.get<PaginatedResponse<ClassGroupMemberRecord>>(
    `/organizations/${orgId}/classes/${classId}/members/`,
    {
      params: {
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.page_size ? { page_size: params.page_size } : {}),
      },
    },
  );
  return response.data;
}

export async function addOrgClassMembers(
  orgId: number,
  classId: number,
  memberIds: number[],
): Promise<ClassGroupMemberRecord[]> {
  const response = await api.post<ClassGroupMemberRecord[]>(
    `/organizations/${orgId}/classes/${classId}/members/`,
    { member_ids: memberIds },
  );
  return response.data;
}

export async function removeOrgClassMember(
  orgId: number,
  classId: number,
  memberId: number,
): Promise<void> {
  await api.delete(`/organizations/${orgId}/classes/${classId}/members/${memberId}/`);
}

// ---------- B2B Subscriptions & Quota ----------

export async function getOrgSubscriptionStatus(
  orgId: number,
): Promise<OrgSubscriptionStatusResponse> {
  const response = await api.get<OrgSubscriptionStatusResponse>(
    `/organizations/${orgId}/subscription/`,
  );
  return response.data;
}

export async function listPublicSubscriptionPlans(): Promise<SubscriptionPlanRecord[]> {
  const response = await api.get<SubscriptionPlanRecord[]>('/billing/subscription-plans/');
  return response.data;
}

export async function listAdminSubscriptionPlans(params?: {
  is_active?: boolean;
}): Promise<SubscriptionPlanRecord[]> {
  const response = await api.get<SubscriptionPlanRecord[]>('/billing/admin/subscription-plans/', {
    params: {
      ...(params?.is_active !== undefined ? { is_active: String(params.is_active) } : {}),
    },
  });
  return response.data;
}

export async function createAdminSubscriptionPlan(
  payload: SubscriptionPlanPayload,
): Promise<SubscriptionPlanRecord> {
  const response = await api.post<SubscriptionPlanRecord>(
    '/billing/admin/subscription-plans/',
    payload,
  );
  return response.data;
}

export async function updateAdminSubscriptionPlan(
  planId: number,
  payload: Partial<SubscriptionPlanPayload>,
): Promise<SubscriptionPlanRecord> {
  const response = await api.patch<SubscriptionPlanRecord>(
    `/billing/admin/subscription-plans/${planId}/`,
    payload,
  );
  return response.data;
}

export async function listAdminOrgSubscriptions(
  params?: PaginationParams & {
    organization_id?: number | null;
    status?: SubscriptionStatus | '';
  },
): Promise<PaginatedResponse<OrganizationSubscriptionRecord>> {
  const response = await api.get<PaginatedResponse<OrganizationSubscriptionRecord>>(
    '/billing/admin/org-subscriptions/',
    {
      params: {
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.page_size ? { page_size: params.page_size } : {}),
        ...(params?.organization_id ? { organization_id: params.organization_id } : {}),
        ...(params?.status ? { status: params.status } : {}),
      },
    },
  );
  return response.data;
}

export async function createAdminOrgSubscription(
  payload: OrganizationSubscriptionPayload,
): Promise<OrganizationSubscriptionRecord> {
  const response = await api.post<OrganizationSubscriptionRecord>(
    '/billing/admin/org-subscriptions/',
    payload,
  );
  return response.data;
}

export async function updateAdminOrgSubscription(
  subId: number,
  payload: Partial<OrganizationSubscriptionPayload>,
): Promise<OrganizationSubscriptionRecord> {
  const response = await api.patch<OrganizationSubscriptionRecord>(
    `/billing/admin/org-subscriptions/${subId}/`,
    payload,
  );
  return response.data;
}

// ---------- FE-2.2: Org Question Banks & Authoring ----------

export async function listOrgQuestionBanks(
  orgId: number,
  params?: PaginationParams & {
    include_platform?: boolean;
    is_active?: boolean;
  },
): Promise<PaginatedResponse<OrgQuestionBankRecord>> {
  const response = await api.get<PaginatedResponse<OrgQuestionBankRecord>>(
    `/organizations/${orgId}/question-banks/`,
    {
      params: {
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.page_size ? { page_size: params.page_size } : {}),
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.include_platform ? { include_platform: 'true' } : {}),
        ...(params?.is_active !== undefined ? { is_active: params.is_active } : {}),
      },
    },
  );
  return response.data;
}

export async function createOrgQuestionBank(
  orgId: number,
  payload: OrgQuestionBankPayload,
): Promise<OrgQuestionBankRecord> {
  const response = await api.post<OrgQuestionBankRecord>(
    `/organizations/${orgId}/question-banks/`,
    payload,
  );
  return response.data;
}

export async function updateOrgQuestionBank(
  orgId: number,
  bankId: number,
  payload: Partial<OrgQuestionBankPayload>,
): Promise<OrgQuestionBankRecord> {
  const response = await api.patch<OrgQuestionBankRecord>(
    `/organizations/${orgId}/question-banks/${bankId}/`,
    payload,
  );
  return response.data;
}

export async function listOrgQuestions(
  orgId: number,
  params?: PaginationParams & {
    include_platform?: boolean;
    workflow_status?: string;
    question_type?: string;
    difficulty?: string;
    question_bank_id?: number | null;
  },
): Promise<PaginatedResponse<OrgQuestionVersionItem>> {
  const response = await api.get<PaginatedResponse<OrgQuestionVersionItem>>(
    `/organizations/${orgId}/questions/`,
    {
      params: {
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.page_size ? { page_size: params.page_size } : {}),
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.include_platform ? { include_platform: 'true' } : {}),
        ...(params?.workflow_status ? { workflow_status: params.workflow_status } : {}),
        ...(params?.question_type ? { question_type: params.question_type } : {}),
        ...(params?.difficulty ? { difficulty: params.difficulty } : {}),
        ...(params?.question_bank_id ? { question_bank_id: params.question_bank_id } : {}),
      },
    },
  );
  return response.data;
}

export async function createOrgQuestion(
  orgId: number,
  payload: OrgQuestionCreatePayload,
): Promise<OrgQuestionVersionDetail> {
  const response = await api.post<OrgQuestionVersionDetail>(
    `/organizations/${orgId}/questions/`,
    payload,
  );
  return response.data;
}

export async function getOrgQuestionVersion(
  orgId: number,
  versionId: number,
): Promise<OrgQuestionVersionDetail> {
  const response = await api.get<OrgQuestionVersionDetail>(
    `/organizations/${orgId}/questions/versions/${versionId}/`,
  );
  return response.data;
}

export async function submitOrgQuestionForReview(
  orgId: number,
  versionId: number,
  comment = '',
): Promise<OrgQuestionVersionDetail> {
  const response = await api.post<OrgQuestionVersionDetail>(
    `/organizations/${orgId}/questions/versions/${versionId}/submit-review/`,
    { comment },
  );
  return response.data;
}

export async function reviewOrgQuestion(
  orgId: number,
  versionId: number,
  payload: {
    decision: 'APPROVED' | 'REVISION_REQUIRED' | 'REJECTED' | 'COMMENTED';
    comments?: string;
    content_accuracy_score?: number;
    answer_key_accuracy_score?: number;
    academic_relevance_score?: number;
    language_clarity_score?: number;
    ambiguity_score?: number;
    difficulty_appropriateness_score?: number;
    reference_verified?: boolean;
  },
): Promise<{ version: OrgQuestionVersionDetail }> {
  const response = await api.post<{ version: OrgQuestionVersionDetail }>(
    `/organizations/${orgId}/questions/versions/${versionId}/reviews/`,
    payload,
  );
  return response.data;
}

export async function publishOrgQuestion(
  orgId: number,
  versionId: number,
  comment = '',
): Promise<OrgQuestionVersionDetail> {
  const response = await api.post<OrgQuestionVersionDetail>(
    `/organizations/${orgId}/questions/versions/${versionId}/publish/`,
    { comment },
  );
  return response.data;
}

export async function retireOrgQuestion(
  orgId: number,
  versionId: number,
  comment = '',
): Promise<OrgQuestionVersionDetail> {
  const response = await api.post<OrgQuestionVersionDetail>(
    `/organizations/${orgId}/questions/versions/${versionId}/retire/`,
    { comment },
  );
  return response.data;
}

export async function bulkImportOrgQuestions(
  orgId: number,
  file: File,
  options?: {
    question_bank_id?: number | null;
    auto_publish?: boolean;
    dry_run?: boolean;
  },
): Promise<OrgQuestionBulkImportResult> {
  const formData = new FormData();
  formData.append('file', file);
  if (options?.question_bank_id) {
    formData.append('question_bank_id', String(options.question_bank_id));
  }
  formData.append('auto_publish', options?.auto_publish ? 'true' : 'false');
  formData.append('dry_run', options?.dry_run ? 'true' : 'false');

  const response = await api.post<OrgQuestionBulkImportResult>(
    `/organizations/${orgId}/questions/import/`,
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );
  return response.data;
}

// ---------- FE-2.2: Org Exams, Revisions & Sessions ----------

export async function listOrgExams(
  orgId: number,
  params?: PaginationParams & { is_active?: boolean },
): Promise<PaginatedResponse<OrgExamRecord>> {
  const response = await api.get<PaginatedResponse<OrgExamRecord>>(
    `/organizations/${orgId}/exams/`,
    {
      params: {
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.page_size ? { page_size: params.page_size } : {}),
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.is_active !== undefined ? { is_active: params.is_active } : {}),
      },
    },
  );
  return response.data;
}

export async function createOrgExam(
  orgId: number,
  payload: OrgExamPayload,
): Promise<OrgExamRecord> {
  const response = await api.post<OrgExamRecord>(`/organizations/${orgId}/exams/`, payload);
  return response.data;
}

export async function updateOrgExam(
  orgId: number,
  examId: number,
  payload: Partial<OrgExamPayload>,
): Promise<OrgExamRecord> {
  const response = await api.patch<OrgExamRecord>(
    `/organizations/${orgId}/exams/${examId}/`,
    payload,
  );
  return response.data;
}

export async function listOrgExamRevisions(
  orgId: number,
  examId: number,
): Promise<OrgAssessmentRevisionRecord[]> {
  const response = await api.get<OrgAssessmentRevisionRecord[]>(
    `/organizations/${orgId}/exams/${examId}/revisions/`,
  );
  return response.data;
}

export async function createOrgExamRevision(
  orgId: number,
  examId: number,
  payload?: { blueprint_id?: number | null; seed?: number | null },
): Promise<OrgAssessmentRevisionRecord> {
  const response = await api.post<OrgAssessmentRevisionRecord>(
    `/organizations/${orgId}/exams/${examId}/revisions/`,
    payload ?? {},
  );
  return response.data;
}

export async function publishOrgExamRevision(
  orgId: number,
  revisionId: number,
  payload: {
    items?: { question_version_id: number; weight?: string }[];
    retire_previous?: boolean;
  },
): Promise<OrgAssessmentRevisionRecord> {
  const response = await api.post<OrgAssessmentRevisionRecord>(
    `/organizations/${orgId}/exams/revisions/${revisionId}/publish/`,
    payload,
  );
  return response.data;
}

export async function listOrgExamSessions(
  orgId: number,
  examId: number,
  params?: PaginationParams & {
    session_type?: OrgSessionType | '';
    session_status?: OrgSessionStatus | '';
  },
): Promise<PaginatedResponse<OrgExamSessionRecord>> {
  const response = await api.get<PaginatedResponse<OrgExamSessionRecord>>(
    `/organizations/${orgId}/exams/${examId}/sessions/`,
    {
      params: {
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.page_size ? { page_size: params.page_size } : {}),
        ...(params?.session_type ? { session_type: params.session_type } : {}),
        ...(params?.session_status ? { session_status: params.session_status } : {}),
      },
    },
  );
  return response.data;
}

export async function createOrgExamSession(
  orgId: number,
  examId: number,
  payload: OrgExamSessionPayload,
): Promise<OrgExamSessionRecord> {
  const response = await api.post<OrgExamSessionRecord>(
    `/organizations/${orgId}/exams/${examId}/sessions/`,
    payload,
  );
  return response.data;
}

export async function updateOrgExamSession(
  orgId: number,
  sessionId: number,
  payload: Partial<OrgExamSessionPayload>,
): Promise<OrgExamSessionRecord> {
  const response = await api.patch<OrgExamSessionRecord>(
    `/organizations/${orgId}/sessions/${sessionId}/`,
    payload,
  );
  return response.data;
}

export async function listMyOrgSessions(
  orgId: number,
  params?: PaginationParams,
): Promise<PaginatedResponse<OrgExamSessionRecord>> {
  const response = await api.get<PaginatedResponse<OrgExamSessionRecord>>(
    `/organizations/${orgId}/my-sessions/`,
    {
      params: {
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.page_size ? { page_size: params.page_size } : {}),
      },
    },
  );
  return response.data;
}

// ---------- FE-2.2: Live Proctor Console & Incident Controls ----------

export async function getOrgSessionMonitor(
  orgId: number,
  sessionId: number,
  params?: {
    class_group_id?: number | null;
    monitor_status?: ProctorMonitorStatus | '';
    search?: string;
    stale_after_seconds?: number;
  },
): Promise<SessionMonitorResponse> {
  const response = await api.get<SessionMonitorResponse>(
    `/organizations/${orgId}/sessions/${sessionId}/monitor/`,
    {
      params: {
        ...(params?.class_group_id ? { class_group_id: params.class_group_id } : {}),
        ...(params?.monitor_status ? { monitor_status: params.monitor_status } : {}),
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.stale_after_seconds
          ? { stale_after_seconds: params.stale_after_seconds }
          : {}),
      },
    },
  );
  return response.data;
}

export async function extendOrgAttemptTime(
  orgId: number,
  attemptId: number,
  payload: ExtendAttemptTimePayload,
): Promise<Attempt> {
  const response = await api.post<Attempt>(
    `/organizations/${orgId}/attempts/${attemptId}/extend-time/`,
    payload,
  );
  return response.data;
}

export async function forceSubmitOrgAttempt(
  orgId: number,
  attemptId: number,
  payload: ForceSubmitAttemptPayload,
): Promise<{ attempt: Attempt; score: Record<string, unknown> }> {
  const response = await api.post<{ attempt: Attempt; score: Record<string, unknown> }>(
    `/organizations/${orgId}/attempts/${attemptId}/force-submit/`,
    payload,
  );
  return response.data;
}

// ---------- FE-2.3: Manual Essay Grading Queue ----------

export async function listOrgGradingQueue(
  orgId: number,
  params?: PaginationParams & {
    exam_id?: number | null;
    session_id?: number | null;
    class_group_id?: number | null;
    item_id?: number | null;
    graded_filter?: GradingFilter;
    manual_only?: boolean;
  },
): Promise<OrgGradingQueueResponse> {
  const response = await api.get<OrgGradingQueueResponse>(
    `/organizations/${orgId}/grading-queue/`,
    {
      params: {
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.page_size ? { page_size: params.page_size } : {}),
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.exam_id ? { exam_id: params.exam_id } : {}),
        ...(params?.session_id ? { session_id: params.session_id } : {}),
        ...(params?.class_group_id ? { class_group_id: params.class_group_id } : {}),
        ...(params?.item_id ? { item_id: params.item_id } : {}),
        ...(params?.graded_filter ? { graded_filter: params.graded_filter } : {}),
        ...(params?.manual_only !== undefined
          ? { manual_only: params.manual_only ? 'true' : 'false' }
          : {}),
      },
    },
  );
  return response.data;
}

export async function gradeOrgAttemptResponse(
  orgId: number,
  attemptId: number,
  responseId: number,
  payload: ManualGradePayload,
): Promise<OrgGradeResponseResult> {
  const response = await api.post<OrgGradeResponseResult>(
    `/organizations/${orgId}/attempts/${attemptId}/responses/${responseId}/grade/`,
    payload,
  );
  return response.data;
}

// ---------- FE-2.3: Academic Reports, Rankings & Session CSV Export ----------

export async function getOrgAcademicReport(
  orgId: number,
  params?: {
    exam_id?: number | null;
    session_id?: number | null;
    class_group_id?: number | null;
    branch_id?: number | null;
  },
): Promise<OrgAcademicReportResponse> {
  const response = await api.get<OrgAcademicReportResponse>(
    `/organizations/${orgId}/reports/overview/`,
    {
      params: {
        ...(params?.exam_id ? { exam_id: params.exam_id } : {}),
        ...(params?.session_id ? { session_id: params.session_id } : {}),
        ...(params?.class_group_id ? { class_group_id: params.class_group_id } : {}),
        ...(params?.branch_id ? { branch_id: params.branch_id } : {}),
      },
    },
  );
  return response.data;
}

export async function listOrgRanking(
  orgId: number,
  params?: PaginationParams & {
    exam_id?: number | null;
    session_id?: number | null;
    class_group_id?: number | null;
    branch_id?: number | null;
  },
): Promise<PaginatedResponse<OrgRankingEntry>> {
  const response = await api.get<PaginatedResponse<OrgRankingEntry>>(
    `/organizations/${orgId}/reports/ranking/`,
    {
      params: {
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.page_size ? { page_size: params.page_size } : {}),
        ...(params?.exam_id ? { exam_id: params.exam_id } : {}),
        ...(params?.session_id ? { session_id: params.session_id } : {}),
        ...(params?.class_group_id ? { class_group_id: params.class_group_id } : {}),
        ...(params?.branch_id ? { branch_id: params.branch_id } : {}),
      },
    },
  );
  return response.data;
}

export async function getOrgStudentReport(
  orgId: number,
  studentUserId: number,
  params?: { exam_id?: number | null },
): Promise<OrgStudentReportResponse> {
  const response = await api.get<OrgStudentReportResponse>(
    `/organizations/${orgId}/reports/students/${studentUserId}/`,
    {
      params: {
        ...(params?.exam_id ? { exam_id: params.exam_id } : {}),
      },
    },
  );
  return response.data;
}

export async function exportOrgSessionScoresCsv(
  orgId: number,
  sessionId: number,
  options?: {
    class_group_id?: number | null;
    sessionCode?: string;
    orgCode?: string;
  },
): Promise<void> {
  const response = await api.get<Blob>(
    `/organizations/${orgId}/sessions/${sessionId}/export-csv/`,
    {
      params: {
        ...(options?.class_group_id ? { class_group_id: options.class_group_id } : {}),
      },
      responseType: 'blob',
    },
  );
  const orgPart = (options?.orgCode || `org_${orgId}`).toLowerCase();
  const sessPart = (options?.sessionCode || `session_${sessionId}`).toLowerCase();
  triggerBlobDownload(response.data, `rekap_${orgPart}_${sessPart}.csv`);
}
