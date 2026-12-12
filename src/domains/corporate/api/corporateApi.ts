import api from '@/core/api/axios';
import type { PaginatedResponse, PaginationParams } from '@/core/api/pagination';

import type {
  AssessmentInvitationRecord,
  CandidateApplicationPayload,
  CandidateApplicationRecord,
  CandidateBulkImportResult,
  CandidateStatus,
  CompetencyFitBand,
  CreateInvitationPayload,
  EmploymentType,
  InvitationStatus,
  JobRequisitionPayload,
  JobRequisitionRecord,
  MasterCompetencyOption,
  PublicInvitationDetail,
  PublicInvitationStartResponse,
  RecruitmentStagePayload,
  RecruitmentStageRecord,
  RequisitionCompetencyTargetPayload,
  RequisitionCompetencyTargetRecord,
  RequisitionHRReportResponse,
  RequisitionStatus,
} from '../types/corporate.types';

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

// Requisitions
export async function listJobRequisitions(
  orgId: number,
  params: PaginationParams & {
    status?: RequisitionStatus | '';
    employment_type?: EmploymentType | '';
    branch_id?: number;
  } = {},
): Promise<PaginatedResponse<JobRequisitionRecord>> {
  const response = await api.get<PaginatedResponse<JobRequisitionRecord>>(
    `/organizations/${orgId}/requisitions/`,
    { params },
  );
  return response.data;
}

export async function createJobRequisition(
  orgId: number,
  payload: JobRequisitionPayload,
): Promise<JobRequisitionRecord> {
  const response = await api.post<JobRequisitionRecord>(
    `/organizations/${orgId}/requisitions/`,
    payload,
  );
  return response.data;
}

export async function updateJobRequisition(
  orgId: number,
  reqId: number,
  payload: Partial<JobRequisitionPayload>,
): Promise<JobRequisitionRecord> {
  const response = await api.patch<JobRequisitionRecord>(
    `/organizations/${orgId}/requisitions/${reqId}/`,
    payload,
  );
  return response.data;
}

// Stages
export async function listRecruitmentStages(
  orgId: number,
  reqId: number,
): Promise<RecruitmentStageRecord[]> {
  const response = await api.get<RecruitmentStageRecord[]>(
    `/organizations/${orgId}/requisitions/${reqId}/stages/`,
  );
  return response.data;
}

export async function createRecruitmentStage(
  orgId: number,
  reqId: number,
  payload: RecruitmentStagePayload,
): Promise<RecruitmentStageRecord> {
  const response = await api.post<RecruitmentStageRecord>(
    `/organizations/${orgId}/requisitions/${reqId}/stages/`,
    payload,
  );
  return response.data;
}

export async function updateRecruitmentStage(
  orgId: number,
  reqId: number,
  stageId: number,
  payload: Partial<RecruitmentStagePayload>,
): Promise<RecruitmentStageRecord> {
  const response = await api.patch<RecruitmentStageRecord>(
    `/organizations/${orgId}/requisitions/${reqId}/stages/${stageId}/`,
    payload,
  );
  return response.data;
}

export async function deleteRecruitmentStage(
  orgId: number,
  reqId: number,
  stageId: number,
): Promise<void> {
  await api.delete(`/organizations/${orgId}/requisitions/${reqId}/stages/${stageId}/`);
}

// Candidates
export async function listRequisitionCandidates(
  orgId: number,
  reqId: number,
  params: PaginationParams & {
    status?: CandidateStatus | '';
    stage_id?: number;
  } = {},
): Promise<PaginatedResponse<CandidateApplicationRecord>> {
  const response = await api.get<PaginatedResponse<CandidateApplicationRecord>>(
    `/organizations/${orgId}/requisitions/${reqId}/candidates/`,
    { params },
  );
  return response.data;
}

export async function createRequisitionCandidate(
  orgId: number,
  reqId: number,
  payload: CandidateApplicationPayload,
): Promise<CandidateApplicationRecord> {
  const response = await api.post<CandidateApplicationRecord>(
    `/organizations/${orgId}/requisitions/${reqId}/candidates/`,
    payload,
  );
  return response.data;
}

export async function updateRequisitionCandidate(
  orgId: number,
  reqId: number,
  candidateId: number,
  payload: Partial<CandidateApplicationPayload>,
): Promise<CandidateApplicationRecord> {
  const response = await api.patch<CandidateApplicationRecord>(
    `/organizations/${orgId}/requisitions/${reqId}/candidates/${candidateId}/`,
    payload,
  );
  return response.data;
}

export async function downloadCandidateImportTemplate(
  orgId: number,
  reqId: number,
  reqCode: string,
): Promise<void> {
  const response = await api.get(
    `/organizations/${orgId}/requisitions/${reqId}/candidates/import-template/`,
    { responseType: 'blob' },
  );
  triggerBlobDownload(response.data, `template_kandidat_${reqCode.toLowerCase()}.csv`);
}

export async function bulkImportCandidatesCsv(
  orgId: number,
  reqId: number,
  file: File,
  dryRun = false,
): Promise<CandidateBulkImportResult> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('dry_run', String(dryRun));
  const response = await api.post<CandidateBulkImportResult>(
    `/organizations/${orgId}/requisitions/${reqId}/candidates/import/`,
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );
  return response.data;
}

// Invitations
export async function listRequisitionInvitations(
  orgId: number,
  reqId: number,
  params: PaginationParams & {
    status?: InvitationStatus | '';
    stage_id?: number;
  } = {},
): Promise<PaginatedResponse<AssessmentInvitationRecord>> {
  const response = await api.get<PaginatedResponse<AssessmentInvitationRecord>>(
    `/organizations/${orgId}/requisitions/${reqId}/invitations/`,
    { params },
  );
  return response.data;
}

export async function createRequisitionInvitations(
  orgId: number,
  reqId: number,
  payload: CreateInvitationPayload,
): Promise<AssessmentInvitationRecord[]> {
  const response = await api.post<AssessmentInvitationRecord[]>(
    `/organizations/${orgId}/requisitions/${reqId}/invitations/`,
    payload,
  );
  return response.data;
}

export async function revokeAssessmentInvitation(
  orgId: number,
  invId: number,
  reason = '',
): Promise<AssessmentInvitationRecord> {
  const response = await api.post<AssessmentInvitationRecord>(
    `/organizations/${orgId}/invitations/${invId}/revoke/`,
    { reason },
  );
  return response.data;
}

export async function resendAssessmentInvitation(
  orgId: number,
  invId: number,
  payload: { expires_in_hours?: number; send_email?: boolean } = {},
): Promise<AssessmentInvitationRecord> {
  const response = await api.post<AssessmentInvitationRecord>(
    `/organizations/${orgId}/invitations/${invId}/resend/`,
    payload,
  );
  return response.data;
}

// Public Invitation endpoints (no auth required)
export async function getPublicInvitation(token: string): Promise<PublicInvitationDetail> {
  const response = await api.get<PublicInvitationDetail>(
    `/invitations/${encodeURIComponent(token)}/`,
  );
  return response.data;
}

export async function startPublicInvitation(token: string): Promise<PublicInvitationStartResponse> {
  const response = await api.post<PublicInvitationStartResponse>(
    `/invitations/${encodeURIComponent(token)}/start/`,
    {},
  );
  return response.data;
}

// Competency Framework & Master Competencies
export async function listMasterCompetencies(): Promise<MasterCompetencyOption[]> {
  const response = await api.get<
    PaginatedResponse<MasterCompetencyOption> | MasterCompetencyOption[]
  >('/master/competencies/', { params: { page_size: 100 } });
  return Array.isArray(response.data) ? response.data : response.data.results;
}

export async function listRequisitionCompetencyTargets(
  orgId: number,
  reqId: number,
): Promise<RequisitionCompetencyTargetRecord[]> {
  const response = await api.get<RequisitionCompetencyTargetRecord[]>(
    `/organizations/${orgId}/requisitions/${reqId}/competencies/`,
  );
  return response.data;
}

export async function createRequisitionCompetencyTarget(
  orgId: number,
  reqId: number,
  payload: RequisitionCompetencyTargetPayload,
): Promise<RequisitionCompetencyTargetRecord> {
  const response = await api.post<RequisitionCompetencyTargetRecord>(
    `/organizations/${orgId}/requisitions/${reqId}/competencies/`,
    payload,
  );
  return response.data;
}

export async function updateRequisitionCompetencyTarget(
  orgId: number,
  reqId: number,
  targetId: number,
  payload: Partial<RequisitionCompetencyTargetPayload>,
): Promise<RequisitionCompetencyTargetRecord> {
  const response = await api.patch<RequisitionCompetencyTargetRecord>(
    `/organizations/${orgId}/requisitions/${reqId}/competencies/${targetId}/`,
    payload,
  );
  return response.data;
}

export async function deleteRequisitionCompetencyTarget(
  orgId: number,
  reqId: number,
  targetId: number,
): Promise<void> {
  await api.delete(`/organizations/${orgId}/requisitions/${reqId}/competencies/${targetId}/`);
}

// HR Report & CSV Export
export interface HRReportFilterParams {
  status?: CandidateStatus | '';
  stage_id?: number;
  fit_band?: CompetencyFitBand | '';
  search?: string;
  sort_by?: 'competency_fit_score' | 'average_cbt_percentage' | 'applied_at' | 'full_name';
}

export async function getRequisitionHRReport(
  orgId: number,
  reqId: number,
  params: HRReportFilterParams = {},
): Promise<RequisitionHRReportResponse> {
  const response = await api.get<RequisitionHRReportResponse>(
    `/organizations/${orgId}/requisitions/${reqId}/hr-report/`,
    { params },
  );
  return response.data;
}

export async function exportRequisitionHRReportCsv(
  orgId: number,
  reqId: number,
  reqCode: string,
  params: HRReportFilterParams = {},
): Promise<void> {
  const response = await api.get(
    `/organizations/${orgId}/requisitions/${reqId}/hr-report/export-csv/`,
    { params, responseType: 'blob' },
  );
  triggerBlobDownload(response.data, `hr_report_${reqCode.toLowerCase()}.csv`);
}
