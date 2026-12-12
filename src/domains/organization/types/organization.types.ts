export type OrgType = 'SCHOOL' | 'BIMBEL' | 'COURSE' | 'CORPORATE' | 'OTHER';

export type OrgRole =
  | 'ORG_ADMIN'
  | 'PRINCIPAL'
  | 'TEACHER'
  | 'PROCTOR'
  | 'HR_RECRUITER'
  | 'TRAINER'
  | 'STUDENT';

export type ClassGroupType = 'CLASS' | 'BATCH' | 'COHORT' | 'DEPARTMENT';

export type BillingCycle = 'MONTHLY' | 'SEMESTER' | 'ANNUAL' | 'CUSTOM';

export type SubscriptionStatus = 'TRIAL' | 'ACTIVE' | 'PAST_DUE' | 'EXPIRED' | 'CANCELLED';

export const ORG_TYPE_OPTIONS: { value: OrgType; label: string }[] = [
  { value: 'SCHOOL', label: 'Sekolah (SD/SMP/SMA/SMK)' },
  { value: 'BIMBEL', label: 'Bimbingan Belajar / Tutoring' },
  { value: 'COURSE', label: 'Lembaga Kursus & Pelatihan' },
  { value: 'CORPORATE', label: 'Perusahaan / Korporasi' },
  { value: 'OTHER', label: 'Institusi Lainnya' },
];

export const ORG_ROLE_OPTIONS: { value: OrgRole; label: string }[] = [
  { value: 'ORG_ADMIN', label: 'Admin Institusi' },
  { value: 'PRINCIPAL', label: 'Kepala Sekolah / Pimpinan' },
  { value: 'TEACHER', label: 'Guru / Tutor' },
  { value: 'PROCTOR', label: 'Pengawas Ujian' },
  { value: 'HR_RECRUITER', label: 'HR / Recruiter' },
  { value: 'TRAINER', label: 'Instruktur / Trainer' },
  { value: 'STUDENT', label: 'Siswa / Peserta' },
];

export const CLASS_GROUP_TYPE_OPTIONS: { value: ClassGroupType; label: string }[] = [
  { value: 'CLASS', label: 'Kelas' },
  { value: 'BATCH', label: 'Batch / Angkatan' },
  { value: 'COHORT', label: 'Kelompok Belajar / Cohort' },
  { value: 'DEPARTMENT', label: 'Departemen / Divisi' },
];

export const BILLING_CYCLE_OPTIONS: { value: BillingCycle; label: string }[] = [
  { value: 'MONTHLY', label: 'Bulanan' },
  { value: 'SEMESTER', label: 'Per Semester (6 Bulan)' },
  { value: 'ANNUAL', label: 'Tahunan' },
  { value: 'CUSTOM', label: 'Kustom / Enterprise' },
];

export const SUBSCRIPTION_STATUS_OPTIONS: { value: SubscriptionStatus; label: string }[] = [
  { value: 'TRIAL', label: 'Masa Uji Coba (Trial)' },
  { value: 'ACTIVE', label: 'Aktif' },
  { value: 'PAST_DUE', label: 'Menunggu Pembayaran' },
  { value: 'EXPIRED', label: 'Kedaluwarsa' },
  { value: 'CANCELLED', label: 'Dibatalkan' },
];

export const ORG_ADMIN_ROLES: OrgRole[] = ['ORG_ADMIN'];
export const ORG_TEACHING_ROLES: OrgRole[] = ['ORG_ADMIN', 'TEACHER', 'TRAINER'];
export const ORG_HR_ROLES: OrgRole[] = ['ORG_ADMIN', 'PRINCIPAL', 'HR_RECRUITER'];
export const ORG_TRAINER_ROLES: OrgRole[] = ['ORG_ADMIN', 'PRINCIPAL', 'TEACHER', 'TRAINER'];
export const ORG_STAFF_ROLES: OrgRole[] = [
  'ORG_ADMIN',
  'PRINCIPAL',
  'TEACHER',
  'PROCTOR',
  'HR_RECRUITER',
  'TRAINER',
];
export const ORG_REPORTING_ROLES: OrgRole[] = [
  'ORG_ADMIN',
  'PRINCIPAL',
  'TEACHER',
  'HR_RECRUITER',
  'TRAINER',
];

export function hasOrgRole(
  role: OrgRole | null | undefined,
  allowed: OrgRole[],
  isPlatformAdmin = false,
): boolean {
  if (isPlatformAdmin) return true;
  if (!role) return false;
  return allowed.includes(role);
}

export function getOrgRoleLabel(role: OrgRole | null | undefined): string {
  if (!role) return 'Admin Platform';
  return ORG_ROLE_OPTIONS.find((item) => item.value === role)?.label ?? role;
}

export interface OrganizationRecord {
  id: number;
  code: string;
  slug: string;
  name: string;
  org_type: OrgType;
  org_type_label: string;
  education_levels: number[];
  email: string;
  phone: string;
  city: string;
  province: string;
  address: string;
  is_active: boolean;
  settings: Record<string, unknown>;
  my_role: OrgRole | null;
  member_count: number;
  branch_count: number;
  class_count: number;
  created_at: string;
  updated_at: string;
}

export interface OrganizationCreatePayload {
  code: string;
  slug?: string;
  name: string;
  org_type: OrgType;
  education_levels?: number[];
  email?: string;
  phone?: string;
  city?: string;
  province?: string;
  address?: string;
  settings?: Record<string, unknown>;
  owner_user_id?: number | null;
}

export interface OrganizationUpdatePayload {
  name?: string;
  org_type?: OrgType;
  education_levels?: number[];
  email?: string;
  phone?: string;
  city?: string;
  province?: string;
  address?: string;
  is_active?: boolean;
  settings?: Record<string, unknown>;
}

export interface OrganizationBranchRecord {
  id: number;
  organization: number;
  code: string;
  name: string;
  city: string;
  address: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrganizationBranchPayload {
  code: string;
  name: string;
  city?: string;
  address?: string;
  is_active?: boolean;
}

export interface OrganizationMemberRecord {
  id: number;
  organization: number;
  user: number;
  username: string;
  email: string;
  full_name: string;
  role: OrgRole;
  role_label: string;
  branch: number | null;
  branch_code: string | null;
  branch_name: string | null;
  member_code: string;
  is_active: boolean;
  joined_at: string;
  updated_at: string;
}

export interface OrganizationMemberCreatePayload {
  user_id?: number | null;
  username?: string;
  email?: string;
  role: OrgRole;
  branch_id?: number | null;
  member_code?: string;
  is_active?: boolean;
}

export interface OrganizationMemberUpdatePayload {
  role?: OrgRole;
  branch_id?: number | null;
  member_code?: string;
  is_active?: boolean;
}

export interface ClassGroupRecord {
  id: number;
  organization: number;
  branch: number | null;
  branch_code: string | null;
  branch_name: string | null;
  code: string;
  name: string;
  academic_year: string;
  group_type: ClassGroupType;
  group_type_label: string;
  education_level: number | null;
  education_level_code: string | null;
  homeroom_teacher: number | null;
  homeroom_teacher_username: string | null;
  is_active: boolean;
  member_count: number;
  created_at: string;
  updated_at: string;
}

export interface ClassGroupPayload {
  code: string;
  name: string;
  branch?: number | null;
  academic_year?: string;
  group_type?: ClassGroupType;
  education_level?: number | null;
  homeroom_teacher?: number | null;
  is_active?: boolean;
}

export interface ClassGroupMemberRecord {
  id: number;
  class_group: number;
  member: number;
  member_detail: OrganizationMemberRecord;
  is_active: boolean;
  enrolled_at: string;
}

export interface MemberBulkImportAccount {
  row: number;
  username: string;
  email: string;
  full_name: string;
  member_code: string;
  role: string;
  temporary_password: string;
}

export interface MemberBulkImportRowError {
  row: number;
  message: string;
}

export interface MemberBulkImportResult {
  total_rows: number;
  valid_rows: number;
  created_users_count: number;
  linked_existing_count: number;
  enrolled_class_count: number;
  failed_count: number;
  dry_run: boolean;
  created_accounts: MemberBulkImportAccount[];
  errors: MemberBulkImportRowError[];
}

export interface SubscriptionPlanRecord {
  id: number;
  code: string;
  name: string;
  description: string;
  billing_cycle: BillingCycle;
  billing_cycle_label: string;
  price_idr: number;
  max_active_participants: number;
  max_staff_admins: number;
  max_exams: number;
  storage_quota_mb: number;
  can_use_platform_bank: boolean;
  features: Record<string, unknown>;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionPlanPayload {
  code: string;
  name: string;
  description?: string;
  billing_cycle: BillingCycle;
  price_idr: number;
  max_active_participants: number;
  max_staff_admins: number;
  max_exams: number;
  storage_quota_mb: number;
  can_use_platform_bank: boolean;
  features?: Record<string, unknown>;
  is_active?: boolean;
  display_order?: number;
}

export interface OrganizationSubscriptionRecord {
  id: number;
  organization: number;
  organization_code: string;
  organization_name: string;
  plan: number;
  plan_detail: SubscriptionPlanRecord;
  status: SubscriptionStatus;
  status_label: string;
  starts_at: string;
  ends_at: string | null;
  seat_limit_override: number | null;
  staff_limit_override: number | null;
  exam_limit_override: number | null;
  effective_max_participants: number;
  effective_max_staff: number;
  effective_max_exams: number;
  is_currently_valid: boolean;
  notes: string;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export interface OrganizationSubscriptionPayload {
  organization: number;
  plan: number;
  status: SubscriptionStatus;
  starts_at?: string;
  ends_at?: string | null;
  seat_limit_override?: number | null;
  staff_limit_override?: number | null;
  exam_limit_override?: number | null;
  notes?: string;
}

export interface OrgQuotaStatus {
  has_active_subscription: boolean;
  has_expired_subscription: boolean;
  active_participants_used: number;
  max_active_participants: number;
  active_staff_used: number;
  max_staff_admins: number;
  exams_used: number;
  max_exams: number;
  storage_quota_mb: number;
  can_use_platform_bank: boolean;
  seat_utilization_percentage: number;
  warning_threshold_reached: boolean;
}

export interface OrgSubscriptionStatusResponse {
  active_subscription: OrganizationSubscriptionRecord | null;
  quota_status: OrgQuotaStatus;
  history: OrganizationSubscriptionRecord[];
}

// ---------- FE-2.2: Org Question Bank, Exams, Sessions & Proctor Monitor ----------

export type ContentVisibility = 'PLATFORM_PUBLIC' | 'ORG_PRIVATE' | 'ORG_SHARED';

export type OrgSessionType = 'REGULAR' | 'MAKEUP' | 'REMEDIAL';

export type OrgSessionStatus = 'SCHEDULED' | 'OPEN' | 'CLOSED' | 'CANCELLED';

export type ProctorMonitorStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'SUBMITTED' | 'EXPIRED';

export const ORG_SESSION_TYPE_OPTIONS: { value: OrgSessionType; label: string }[] = [
  { value: 'REGULAR', label: 'Reguler' },
  { value: 'MAKEUP', label: 'Ujian Susulan' },
  { value: 'REMEDIAL', label: 'Remedial' },
];

export const ORG_SESSION_STATUS_OPTIONS: { value: OrgSessionStatus; label: string }[] = [
  { value: 'SCHEDULED', label: 'Terjadwal' },
  { value: 'OPEN', label: 'Dibuka' },
  { value: 'CLOSED', label: 'Ditutup' },
  { value: 'CANCELLED', label: 'Dibatalkan' },
];

export const PROCTOR_MONITOR_STATUS_OPTIONS: { value: ProctorMonitorStatus; label: string }[] = [
  { value: 'NOT_STARTED', label: 'Belum Mulai' },
  { value: 'IN_PROGRESS', label: 'Sedang Mengerjakan' },
  { value: 'SUBMITTED', label: 'Sudah Selesai' },
  { value: 'EXPIRED', label: 'Waktu Habis' },
];

export interface OrgQuestionBankRecord {
  id: number;
  code: string;
  name: string;
  description: string;
  owner: number | null;
  organization?: number | null;
  visibility?: ContentVisibility;
  is_active: boolean;
  categories?: number[];
  created_at?: string;
}

export interface OrgQuestionBankPayload {
  code: string;
  name: string;
  description?: string;
  visibility?: 'ORG_PRIVATE' | 'ORG_SHARED';
  is_active?: boolean;
}

export interface OrgQuestionVersionItem {
  id: number;
  question: number;
  question_code: string;
  organization: number | null;
  visibility: ContentVisibility;
  version_number: number;
  workflow_status: 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED' | 'PUBLISHED' | 'RETIRED';
  canonical_status: string;
  question_text: string;
  question_type: string;
  difficulty: string;
  language: string;
  is_ai_generated: boolean;
  subject: number | null;
  topic: number | null;
  option_count: number;
  created_at: string;
  approved_at: string | null;
  published_at: string | null;
}

export interface OrgQuestionVersionOption {
  id: number;
  option_text: string;
  match_target?: string;
  media_url?: string;
  is_correct: boolean;
  option_score: string | null;
  order: number;
}

export interface OrgQuestionVersionDetail extends OrgQuestionVersionItem {
  explanation: string;
  media_url?: string;
  expected_answer_text?: string;
  numerical_tolerance?: string | null;
  estimated_time_seconds?: number | null;
  options: OrgQuestionVersionOption[];
}

export interface OrgQuestionCreatePayload {
  question_text: string;
  question_type: string;
  difficulty: string;
  explanation?: string;
  expected_answer_text?: string;
  numerical_tolerance?: string | null;
  estimated_time_seconds?: number | null;
  question_bank_id?: number | null;
  options?: {
    option_text: string;
    match_target?: string;
    is_correct: boolean;
    option_score?: number | null;
    order?: number;
  }[];
}

export interface OrgQuestionBulkImportResult {
  dry_run: boolean;
  total_rows: number;
  valid_rows: number;
  created_count: number;
  published_count?: number;
  failed_count: number;
  errors: { row: number; message: string }[];
}

export interface OrgExamRecord {
  id: number;
  title: string;
  description: string;
  organization: number | null;
  visibility: 'PUBLIC' | 'ORG_ONLY';
  category: number | null;
  category_name?: string | null;
  market_category?: number | null;
  education_level?: number | null;
  education_level_name?: string | null;
  exam_type?: number | null;
  exam_type_name?: string | null;
  duration: number;
  is_active: boolean;
  available_from: string | null;
  available_until: string | null;
  max_attempts: number | null;
  passing_score: string | null;
  shuffle_questions: boolean;
  shuffle_options: boolean;
  show_result_immediately: boolean;
  show_explanation: boolean;
  is_free: boolean;
  require_fullscreen: boolean;
  disable_copy_paste: boolean;
  max_violations: number;
  auto_submit_on_violation: boolean;
  requires_token: boolean;
  assessment_status: string;
  assessment_status_label: string;
  disclaimer_text?: string;
  effective_disclaimer?: string;
}

export interface OrgExamPayload {
  title: string;
  description?: string;
  category?: number | null;
  market_category?: number | null;
  education_level?: number | null;
  exam_type?: number | null;
  duration: number;
  is_active?: boolean;
  max_attempts?: number | null;
  passing_score?: string | null;
  shuffle_questions?: boolean;
  shuffle_options?: boolean;
  show_result_immediately?: boolean;
  show_explanation?: boolean;
  is_free?: boolean;
  require_fullscreen?: boolean;
  disable_copy_paste?: boolean;
  max_violations?: number;
  auto_submit_on_violation?: boolean;
  access_token?: string;
  assessment_status?: string;
  disclaimer_text?: string;
}

export interface OrgAssessmentRevisionRecord {
  id: number;
  exam: number;
  blueprint: number | null;
  revision_number: number;
  status: 'DRAFT' | 'PUBLISHED' | 'RETIRED';
  item_count: number;
  created_at: string;
  published_at: string | null;
}

export interface OrgExamSessionRecord {
  id: number;
  exam: number;
  organization: number | null;
  title: string;
  code: string;
  session_type: OrgSessionType;
  session_type_label: string;
  access_token?: string;
  requires_token: boolean;
  starts_at: string;
  ends_at: string;
  allow_late_join_minutes: number;
  max_participants: number | null;
  target_class_groups: number[];
  eligible_users: number[];
  session_status: OrgSessionStatus;
  session_status_label: string;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export interface OrgExamSessionPayload {
  title: string;
  code: string;
  session_type: OrgSessionType;
  access_token?: string;
  starts_at: string;
  ends_at: string;
  allow_late_join_minutes?: number;
  max_participants?: number | null;
  target_class_groups?: number[];
  eligible_users?: number[];
  session_status?: OrgSessionStatus;
}

export interface SessionMonitorSummary {
  session_id: number;
  session_code: string;
  session_title: string;
  session_status: OrgSessionStatus;
  session_type: OrgSessionType;
  exam_id: number;
  total_eligible: number;
  not_started_count: number;
  in_progress_count: number;
  submitted_count: number;
  expired_count: number;
  stalled_count: number;
  violation_alert_count: number;
}

export interface SessionMonitorParticipant {
  participant_id: number;
  username: string;
  full_name: string;
  member_code: string;
  class_group_id: number | null;
  class_group_name: string | null;
  attempt_id: number | null;
  monitor_status: ProctorMonitorStatus;
  answered_count: number;
  total_questions: number;
  progress_percent: number;
  remaining_seconds: number | null;
  extra_time_minutes: number;
  violation_count: number;
  last_activity_at: string | null;
  is_stalled: boolean;
  score_percentage: string | null;
}

export interface SessionMonitorResponse {
  summary: SessionMonitorSummary;
  participants: SessionMonitorParticipant[];
}

export interface ExtendAttemptTimePayload {
  minutes: number;
  reason: string;
  allow_reopen_expired?: boolean;
}

export interface ForceSubmitAttemptPayload {
  reason: string;
}

// ---------- FE-2.3: Manual Essay Grading Queue, Academic Reports & Rankings ----------

export type GradingFilter = 'PENDING' | 'GRADED' | 'ALL';

export interface GradingQueueSummary {
  total_count: number;
  pending_count: number;
  graded_count: number;
}

export interface GradingQueueItem {
  id: number;
  attempt_id: number;
  exam_id: number;
  exam_title: string;
  session_id: number | null;
  session_code: string | null;
  participant_id: number | null;
  participant_username: string | null;
  participant_full_name: string;
  class_group_id: number | null;
  class_group_name: string | null;
  item_id: number;
  question_order: number;
  question_type: string;
  question_text: string;
  expected_answer: string;
  max_weight: string;
  answer_text: string;
  score: string;
  is_correct: boolean | null;
  graded_at: string | null;
  graded_by_username: string | null;
  grading_notes: string;
  submitted_at: string | null;
}

export interface OrgGradingQueueResponse {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  next: string | null;
  previous: string | null;
  results: GradingQueueItem[];
  summary: GradingQueueSummary;
}

export interface ManualGradePayload {
  score: number | string;
  is_correct?: boolean | null;
  grading_notes?: string;
}

export interface OrgGradeResponseResult {
  response: Record<string, unknown>;
  score: {
    total_score: string;
    max_score: string;
    percentage: string;
    is_passed: boolean | null;
  };
}

export interface AcademicOverviewStats {
  attempt_count: number;
  participant_count: number;
  avg_percentage: number;
  highest_percentage: number;
  lowest_percentage: number;
  pass_rate_percentage: number | null;
}

export interface ClassGroupReportRow extends AcademicOverviewStats {
  class_group_id: number;
  class_group_code: string;
  class_group_name: string;
  academic_year: string;
  branch_id: number | null;
  branch_name: string | null;
}

export interface BranchReportRow extends AcademicOverviewStats {
  branch_id: number;
  branch_code: string;
  branch_name: string;
}

export interface DiagnosticBaseRow {
  total_items: number;
  answered_items: number;
  correct_items: number;
  total_score: number;
  max_score: number;
  percentage: number;
  accuracy_percentage: number;
}

export interface DiagnosticSubjectRow extends DiagnosticBaseRow {
  subject_id: number;
  subject_code: string;
  subject_name: string;
}

export interface DiagnosticTopicRow extends DiagnosticBaseRow {
  topic_id: number;
  topic_name: string;
  subject_id: number;
  subject_name: string;
}

export interface DiagnosticCompetencyRow extends DiagnosticBaseRow {
  competency_id: number;
  competency_code: string;
  competency_name: string;
}

export interface OrgAcademicReportResponse {
  organization_id: number;
  organization_code: string;
  organization_name: string;
  overview: AcademicOverviewStats;
  by_class_group: ClassGroupReportRow[];
  by_branch: BranchReportRow[];
  subject_diagnostics: DiagnosticSubjectRow[];
  topic_diagnostics: DiagnosticTopicRow[];
  competency_diagnostics: DiagnosticCompetencyRow[];
  weakest_topics?: DiagnosticTopicRow[];
}

export interface OrgRankingEntry {
  org_rank: number;
  branch_rank: number | null;
  class_rank: number | null;
  attempt_id: number;
  participant_id: number | null;
  username: string;
  full_name: string;
  member_code: string;
  class_group_id: number | null;
  class_group_name: string | null;
  branch_id: number | null;
  branch_name: string | null;
  total_score: string;
  max_score: string;
  percentage: string;
  is_passed: boolean | null;
  finished_at: string | null;
  is_anonymized: boolean;
}

export interface OrgStudentAttemptRow {
  attempt_id: number;
  exam_id: number;
  exam_title: string;
  session_id: number | null;
  session_code: string | null;
  class_group_name: string | null;
  status: string;
  total_score: string | null;
  max_score: string | null;
  percentage: string | null;
  is_passed: boolean | null;
  started_at: string;
  finished_at: string | null;
}

export interface OrgStudentReportResponse {
  organization_id: number;
  student_user_id: number;
  username: string;
  full_name: string;
  member_code: string;
  branch_name: string | null;
  overview: AcademicOverviewStats;
  history: OrgStudentAttemptRow[];
  subject_diagnostics: DiagnosticSubjectRow[];
  topic_diagnostics: DiagnosticTopicRow[];
  competency_diagnostics: DiagnosticCompetencyRow[];
  weakest_topics?: DiagnosticTopicRow[];
}


