import api from '@/core/api/axios';
import type { PaginatedResponse, PaginationParams } from '@/core/api/pagination';

import type {
  EnrollParticipantsPayload,
  EnrollParticipantsResult,
  InternalCertificateRecord,
  InternalCertificateStatus,
  IssueCertificatesPayload,
  IssueCertificatesResult,
  MyTrainingItem,
  PublicCertificateVerifyResponse,
  TrainingEnrollmentRecord,
  TrainingEnrollmentStatus,
  TrainingLearningGainReportResponse,
  TrainingModulePayload,
  TrainingModuleRecord,
  TrainingProgramPayload,
  TrainingProgramRecord,
  TrainingProgramStatus,
} from '../types/training.types';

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

// Programs
export async function listTrainingPrograms(
  orgId: number,
  params: PaginationParams & {
    status?: TrainingProgramStatus | '';
    branch_id?: number;
  } = {},
): Promise<PaginatedResponse<TrainingProgramRecord>> {
  const response = await api.get<PaginatedResponse<TrainingProgramRecord>>(
    `/organizations/${orgId}/trainings/`,
    { params },
  );
  return response.data;
}

export async function createTrainingProgram(
  orgId: number,
  payload: TrainingProgramPayload,
): Promise<TrainingProgramRecord> {
  const response = await api.post<TrainingProgramRecord>(
    `/organizations/${orgId}/trainings/`,
    payload,
  );
  return response.data;
}

export async function updateTrainingProgram(
  orgId: number,
  programId: number,
  payload: Partial<TrainingProgramPayload>,
): Promise<TrainingProgramRecord> {
  const response = await api.patch<TrainingProgramRecord>(
    `/organizations/${orgId}/trainings/${programId}/`,
    payload,
  );
  return response.data;
}

// Modules
export async function listTrainingModules(
  orgId: number,
  programId: number,
): Promise<TrainingModuleRecord[]> {
  const response = await api.get<TrainingModuleRecord[]>(
    `/organizations/${orgId}/trainings/${programId}/modules/`,
  );
  return response.data;
}

export async function createTrainingModule(
  orgId: number,
  programId: number,
  payload: TrainingModulePayload,
): Promise<TrainingModuleRecord> {
  const response = await api.post<TrainingModuleRecord>(
    `/organizations/${orgId}/trainings/${programId}/modules/`,
    payload,
  );
  return response.data;
}

export async function deleteTrainingModule(
  orgId: number,
  programId: number,
  moduleId: number,
): Promise<void> {
  await api.delete(`/organizations/${orgId}/trainings/${programId}/modules/${moduleId}/`);
}

// Enrollments
export async function listTrainingEnrollments(
  orgId: number,
  programId: number,
  params: PaginationParams & {
    status?: TrainingEnrollmentStatus | '';
    class_group_id?: number;
  } = {},
): Promise<PaginatedResponse<TrainingEnrollmentRecord>> {
  const response = await api.get<PaginatedResponse<TrainingEnrollmentRecord>>(
    `/organizations/${orgId}/trainings/${programId}/enrollments/`,
    { params },
  );
  return response.data;
}

export async function enrollTrainingParticipants(
  orgId: number,
  programId: number,
  payload: EnrollParticipantsPayload,
): Promise<EnrollParticipantsResult> {
  const response = await api.post<EnrollParticipantsResult>(
    `/organizations/${orgId}/trainings/${programId}/enrollments/`,
    payload,
  );
  return response.data;
}

export async function updateTrainingEnrollment(
  orgId: number,
  programId: number,
  enrollmentId: number,
  payload: {
    status?: TrainingEnrollmentStatus;
    participant_level?: string;
    notes?: string;
  },
): Promise<TrainingEnrollmentRecord> {
  const response = await api.patch<TrainingEnrollmentRecord>(
    `/organizations/${orgId}/trainings/${programId}/enrollments/${enrollmentId}/`,
    payload,
  );
  return response.data;
}

export async function deleteTrainingEnrollment(
  orgId: number,
  programId: number,
  enrollmentId: number,
): Promise<void> {
  await api.delete(`/organizations/${orgId}/trainings/${programId}/enrollments/${enrollmentId}/`);
}

// Learning Gain Analytics
export interface TrainingAnalyticsFilters {
  class_group_id?: number;
  status?: TrainingEnrollmentStatus | '';
  search?: string;
}

export async function getTrainingAnalytics(
  orgId: number,
  programId: number,
  params: TrainingAnalyticsFilters = {},
): Promise<TrainingLearningGainReportResponse> {
  const response = await api.get<TrainingLearningGainReportResponse>(
    `/organizations/${orgId}/trainings/${programId}/analytics/`,
    { params },
  );
  return response.data;
}

export async function exportTrainingAnalyticsCsv(
  orgId: number,
  programId: number,
  programCode: string,
  params: TrainingAnalyticsFilters = {},
): Promise<void> {
  const response = await api.get(
    `/organizations/${orgId}/trainings/${programId}/analytics/export-csv/`,
    { params, responseType: 'blob' },
  );
  triggerBlobDownload(response.data, `learning_gain_${programCode.toLowerCase()}.csv`);
}

// Internal Certificates
export async function listTrainingCertificates(
  orgId: number,
  programId: number,
  params: PaginationParams & { status?: InternalCertificateStatus | '' } = {},
): Promise<PaginatedResponse<InternalCertificateRecord>> {
  const response = await api.get<PaginatedResponse<InternalCertificateRecord>>(
    `/organizations/${orgId}/trainings/${programId}/certificates/`,
    { params },
  );
  return response.data;
}

export async function issueTrainingCertificates(
  orgId: number,
  programId: number,
  payload: IssueCertificatesPayload,
): Promise<IssueCertificatesResult> {
  const response = await api.post<IssueCertificatesResult>(
    `/organizations/${orgId}/trainings/${programId}/certificates/`,
    payload,
  );
  return response.data;
}

export async function revokeInternalCertificate(
  orgId: number,
  certId: number,
  reason = '',
): Promise<InternalCertificateRecord> {
  const response = await api.post<InternalCertificateRecord>(
    `/organizations/${orgId}/certificates/${certId}/revoke/`,
    { reason },
  );
  return response.data;
}

// Participant Portal
export async function listMyTrainings(orgId: number): Promise<MyTrainingItem[]> {
  const response = await api.get<MyTrainingItem[]>(`/organizations/${orgId}/my-trainings/`);
  return response.data;
}

export async function listMyCertificates(orgId: number): Promise<InternalCertificateRecord[]> {
  const response = await api.get<InternalCertificateRecord[]>(
    `/organizations/${orgId}/my-certificates/`,
  );
  return response.data;
}

// Public Verification (no auth required)
export async function verifyPublicCertificate(
  code: string,
): Promise<PublicCertificateVerifyResponse> {
  const response = await api.get<PublicCertificateVerifyResponse>(
    `/certificates/verify/${encodeURIComponent(code)}/`,
  );
  return response.data;
}
