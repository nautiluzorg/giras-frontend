import type { UserProfile } from '@/core/auth/auth.types';
import type { Attempt } from '@/domains/assessment/attempt/types/attempt.types';

export type EmploymentType =
  | 'FULL_TIME'
  | 'CONTRACT'
  | 'INTERNSHIP'
  | 'MANAGEMENT_TRAINEE'
  | 'INTERNAL_PROMOTION';

export type RequisitionStatus = 'DRAFT' | 'OPEN' | 'CLOSED' | 'ARCHIVED';

export type RecruitmentStageType =
  | 'CBT_EXAM'
  | 'TECHNICAL_CASE'
  | 'INTERVIEW'
  | 'PRACTICAL'
  | 'PORTFOLIO';

export type CandidateStatus =
  | 'APPLIED'
  | 'INVITED'
  | 'IN_PROGRESS'
  | 'SHORTLISTED'
  | 'OFFERED'
  | 'HIRED'
  | 'REJECTED'
  | 'WITHDRAWN';

export type InvitationStatus =
  | 'PENDING'
  | 'OPENED'
  | 'STARTED'
  | 'COMPLETED'
  | 'EXPIRED'
  | 'REVOKED';

export type CompetencyFitBand =
  | 'HIGH_FIT'
  | 'MODERATE_FIT'
  | 'NEEDS_REVIEW'
  | 'INSUFFICIENT_DATA';

export const EMPLOYMENT_TYPE_OPTIONS: { value: EmploymentType; label: string }[] = [
  { value: 'FULL_TIME', label: 'Full-Time / Tetap' },
  { value: 'CONTRACT', label: 'Kontrak (PKWT)' },
  { value: 'INTERNSHIP', label: 'Magang / Internship' },
  { value: 'MANAGEMENT_TRAINEE', label: 'Management Trainee' },
  { value: 'INTERNAL_PROMOTION', label: 'Promosi / Seleksi Internal' },
];

export const REQUISITION_STATUS_OPTIONS: { value: RequisitionStatus; label: string }[] = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'OPEN', label: 'Dibuka' },
  { value: 'CLOSED', label: 'Ditutup' },
  { value: 'ARCHIVED', label: 'Diarsipkan' },
];

export const STAGE_TYPE_OPTIONS: { value: RecruitmentStageType; label: string }[] = [
  { value: 'CBT_EXAM', label: 'Tes CBT / Online Assessment' },
  { value: 'TECHNICAL_CASE', label: 'Tes Teknis / Studi Kasus' },
  { value: 'INTERVIEW', label: 'Wawancara (Non-CBT)' },
  { value: 'PRACTICAL', label: 'Uji Praktik / Lapangan (Non-CBT)' },
  { value: 'PORTFOLIO', label: 'Review Portofolio / Administrasi' },
];

export const CANDIDATE_STATUS_OPTIONS: { value: CandidateStatus; label: string }[] = [
  { value: 'APPLIED', label: 'Melamar / Terdaftar' },
  { value: 'INVITED', label: 'Diundang Tes' },
  { value: 'IN_PROGRESS', label: 'Dalam Proses Seleksi' },
  { value: 'SHORTLISTED', label: 'Shortlisted' },
  { value: 'OFFERED', label: 'Penawaran (Offered)' },
  { value: 'HIRED', label: 'Diterima (Hired)' },
  { value: 'REJECTED', label: 'Tidak Lolos' },
  { value: 'WITHDRAWN', label: 'Mengundurkan Diri' },
];

export const FIT_BAND_OPTIONS: { value: CompetencyFitBand; label: string }[] = [
  { value: 'HIGH_FIT', label: 'Tinggi (Indikatif)' },
  { value: 'MODERATE_FIT', label: 'Cukup (Indikatif)' },
  { value: 'NEEDS_REVIEW', label: 'Perlu Peninjauan HR' },
  { value: 'INSUFFICIENT_DATA', label: 'Data Asesmen Belum Cukup' },
];

export function getCandidateStatusColor(
  status: CandidateStatus | string,
): 'default' | 'primary' | 'info' | 'warning' | 'success' | 'error' {
  switch (status) {
    case 'HIRED':
      return 'success';
    case 'OFFERED':
    case 'SHORTLISTED':
      return 'primary';
    case 'INVITED':
    case 'IN_PROGRESS':
      return 'info';
    case 'REJECTED':
      return 'error';
    case 'WITHDRAWN':
      return 'warning';
    default:
      return 'default';
  }
}

export function getInvitationStatusColor(
  status: InvitationStatus | string,
): 'default' | 'primary' | 'info' | 'warning' | 'success' | 'error' {
  switch (status) {
    case 'COMPLETED':
      return 'success';
    case 'STARTED':
      return 'primary';
    case 'OPENED':
      return 'info';
    case 'PENDING':
      return 'warning';
    case 'EXPIRED':
    case 'REVOKED':
      return 'error';
    default:
      return 'default';
  }
}

export function getFitBandColor(
  band: CompetencyFitBand | string,
): 'default' | 'success' | 'info' | 'warning' {
  switch (band) {
    case 'HIGH_FIT':
      return 'success';
    case 'MODERATE_FIT':
      return 'info';
    case 'NEEDS_REVIEW':
      return 'warning';
    default:
      return 'default';
  }
}

export function buildPublicInvitationUrl(token: string, origin?: string): string {
  const base =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173');
  return `${base.replace(/\/$/, '')}/invite/${token}`;
}

export interface JobRequisitionRecord {
  id: number;
  organization: number;
  branch: number | null;
  branch_code: string | null;
  branch_name: string | null;
  code: string;
  title: string;
  department: string;
  description: string;
  employment_type: EmploymentType;
  employment_type_label: string;
  status: RequisitionStatus;
  status_label: string;
  target_headcount: number;
  opens_at: string | null;
  closes_at: string | null;
  target_competencies: number[];
  stage_count: number;
  candidate_count: number;
  competency_target_count: number;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export interface JobRequisitionPayload {
  branch?: number | null;
  code: string;
  title: string;
  department?: string;
  description?: string;
  employment_type?: EmploymentType;
  status?: RequisitionStatus;
  target_headcount?: number;
  opens_at?: string | null;
  closes_at?: string | null;
}

export interface RecruitmentStageRecord {
  id: number;
  requisition: number;
  stage_order: number;
  name: string;
  stage_type: RecruitmentStageType;
  stage_type_label: string;
  exam: number | null;
  exam_title: string | null;
  min_passing_percentage: string | null;
  is_required: boolean;
  instructions: string;
  created_at: string;
  updated_at: string;
}

export interface RecruitmentStagePayload {
  stage_order: number;
  name: string;
  stage_type: RecruitmentStageType;
  exam?: number | null;
  min_passing_percentage?: string | number | null;
  is_required?: boolean;
  instructions?: string;
}

export interface CandidateApplicationRecord {
  id: number;
  organization: number;
  requisition: number;
  user: number | null;
  username: string | null;
  candidate_code: string;
  full_name: string;
  email: string;
  phone_number: string;
  source: string;
  current_stage: number | null;
  current_stage_name: string | null;
  current_stage_order: number | null;
  status: CandidateStatus;
  status_label: string;
  hr_notes: string;
  applied_at: string;
  updated_at: string;
}

export interface CandidateApplicationPayload {
  full_name: string;
  email: string;
  phone_number?: string;
  candidate_code?: string;
  source?: string;
  current_stage?: number | null;
  status?: CandidateStatus;
  hr_notes?: string;
}

export interface CandidateBulkImportResult {
  total_rows: number;
  valid_rows: number;
  created_count: number;
  updated_count: number;
  failed_count: number;
  dry_run: boolean;
  errors: { row: number; message: string }[];
}

export interface AssessmentInvitationRecord {
  id: number;
  organization: number;
  application: number;
  candidate_name: string;
  candidate_email: string;
  stage: number;
  stage_name: string;
  exam: number;
  exam_title: string;
  exam_session: number | null;
  attempt: number | null;
  attempt_status: string | null;
  token: string;
  status: InvitationStatus;
  status_label: string;
  expires_at: string;
  max_uses: number;
  used_count: number;
  sent_at: string | null;
  opened_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  revoked_at: string | null;
  notes: string;
  created_at: string;
}

export interface CreateInvitationPayload {
  stage_id: number;
  application_ids: number[];
  exam_id?: number | null;
  exam_session_id?: number | null;
  expires_in_hours?: number;
  max_uses?: number;
  notes?: string;
  send_email?: boolean;
}

export interface PublicInvitationDetail {
  token: string;
  status: InvitationStatus;
  status_label: string;
  organization_name: string;
  requisition_code: string;
  requisition_title: string;
  stage_name: string;
  stage_instructions: string;
  exam_id: number;
  exam_title: string;
  exam_duration: number;
  assessment_status_label: string;
  effective_disclaimer: string;
  candidate_name: string;
  expires_at: string;
  is_expired: boolean;
  requires_login: boolean;
  attempt_id: number | null;
}

export interface PublicInvitationStartResponse {
  attempt: Attempt;
  invitation_status: InvitationStatus;
  created: boolean;
  access?: string;
  refresh?: string;
  user?: UserProfile;
}

export interface MasterCompetencyOption {
  id: number;
  code: string;
  name: string;
  description?: string;
  is_active?: boolean;
}

export interface RequisitionCompetencyTargetRecord {
  id: number;
  requisition: number;
  competency: number;
  competency_code: string;
  competency_name: string;
  target_percentage: string;
  weight: string;
  is_mandatory: boolean;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface RequisitionCompetencyTargetPayload {
  competency: number;
  target_percentage: string | number;
  weight: string | number;
  is_mandatory: boolean;
  notes?: string;
}

export interface HRReportStageMeta {
  stage_id: number;
  stage_order: number;
  name: string;
  stage_type: RecruitmentStageType;
  stage_type_label: string;
  is_non_cbt: boolean;
  min_passing_percentage: number | null;
}

export interface HRReportCompetencyTargetMeta {
  target_id: number | null;
  competency_id: number;
  competency_code: string;
  competency_name: string;
  target_percentage: number;
  weight: number;
  is_mandatory: boolean;
  notes: string;
  source: string;
}

export interface HRReportCandidateStageResult {
  stage_id: number;
  stage_order: number;
  stage_name: string;
  stage_type: RecruitmentStageType;
  stage_type_label: string;
  is_non_cbt: boolean;
  min_passing_percentage: number | null;
  invitation_id: number | null;
  invitation_status: InvitationStatus | null;
  attempt_id: number | null;
  attempt_status: string | null;
  total_score: number | null;
  max_score: number | null;
  percentage: number | null;
  meets_stage_threshold: boolean | null;
  violation_count: number;
  finished_at: string | null;
  non_cbt_note: string;
}

export interface HRReportCandidateCompetencyScore {
  competency_id: number;
  competency_code: string;
  competency_name: string;
  target_percentage: number;
  weight: number;
  is_mandatory: boolean;
  achieved_percentage: number | null;
  gap_percentage: number | null;
  fit_ratio: number | null;
  meets_target: boolean | null;
}

export interface HRReportCandidateRow {
  indicative_rank: number;
  application_id: number;
  candidate_code: string;
  full_name: string;
  email: string;
  phone_number: string;
  source: string;
  status: CandidateStatus;
  status_label: string;
  current_stage_id: number | null;
  current_stage_name: string | null;
  applied_at: string;
  completed_cbt_stages: number;
  total_cbt_stages: number;
  average_cbt_percentage: number | null;
  total_violations: number;
  competency_fit_score: number | null;
  evaluated_competency_count: number;
  total_competency_targets: number;
  mandatory_competencies_met: boolean | null;
  fit_band: CompetencyFitBand;
  fit_band_label: string;
  stage_results: HRReportCandidateStageResult[];
  competency_scores: HRReportCandidateCompetencyScore[];
  hr_notes: string;
}

export interface RequisitionHRReportResponse {
  requisition: {
    id: number;
    code: string;
    title: string;
    department: string;
    employment_type: EmploymentType;
    employment_type_label: string;
    status: RequisitionStatus;
    status_label: string;
    target_headcount: number;
  };
  summary: {
    total_candidates: number;
    by_status: Record<string, number>;
    by_fit_band: Record<string, number>;
    completed_any_cbt_count: number;
    average_cbt_percentage: number | null;
    average_competency_fit_score: number | null;
    total_stages: number;
    cbt_stages_count: number;
    non_cbt_stages_count: number;
  };
  stages: HRReportStageMeta[];
  competency_targets: HRReportCompetencyTargetMeta[];
  candidates: HRReportCandidateRow[];
  governance_disclaimer: string;
}
