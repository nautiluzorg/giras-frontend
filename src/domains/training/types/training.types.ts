export type TrainingProgramStatus = 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';

export type TrainingModuleType = 'LESSON' | 'QUIZ' | 'PRACTICAL_EVAL' | 'FINAL_EVAL';

export type TrainingEnrollmentStatus = 'ENROLLED' | 'IN_PROGRESS' | 'COMPLETED' | 'DROPPED';

export type InternalCertificateStatus = 'ACTIVE' | 'REVOKED';

export const TRAINING_PROGRAM_STATUS_OPTIONS: { value: TrainingProgramStatus; label: string }[] = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'ACTIVE', label: 'Aktif' },
  { value: 'COMPLETED', label: 'Selesai' },
  { value: 'ARCHIVED', label: 'Diarsipkan' },
];

export const TRAINING_MODULE_TYPE_OPTIONS: { value: TrainingModuleType; label: string }[] = [
  { value: 'LESSON', label: 'Materi / Pembelajaran' },
  { value: 'QUIZ', label: 'Ujian / Kuis Modul (CBT)' },
  { value: 'PRACTICAL_EVAL', label: 'Evaluasi Praktik (Non-CBT)' },
  { value: 'FINAL_EVAL', label: 'Evaluasi Akhir Modul' },
];

export const TRAINING_ENROLLMENT_STATUS_OPTIONS: {
  value: TrainingEnrollmentStatus;
  label: string;
}[] = [
  { value: 'ENROLLED', label: 'Terdaftar' },
  { value: 'IN_PROGRESS', label: 'Sedang Berjalan' },
  { value: 'COMPLETED', label: 'Selesai' },
  { value: 'DROPPED', label: 'Mengundurkan Diri / Gugur' },
];

export function getTrainingProgramStatusColor(
  status: TrainingProgramStatus | string,
): 'default' | 'success' | 'info' | 'warning' {
  switch (status) {
    case 'ACTIVE':
      return 'success';
    case 'COMPLETED':
      return 'info';
    case 'DRAFT':
      return 'warning';
    default:
      return 'default';
  }
}

export function getEnrollmentStatusColor(
  status: TrainingEnrollmentStatus | string,
): 'default' | 'primary' | 'info' | 'success' | 'error' {
  switch (status) {
    case 'COMPLETED':
      return 'success';
    case 'IN_PROGRESS':
      return 'primary';
    case 'ENROLLED':
      return 'info';
    case 'DROPPED':
      return 'error';
    default:
      return 'default';
  }
}

export function formatGainDelta(delta: number | null | undefined): string {
  if (delta === null || delta === undefined) return '-';
  const sign = delta > 0 ? '+' : '';
  return `${sign}${delta.toFixed(1)}%`;
}

export function buildPublicCertificateVerifyUrl(code: string, origin?: string): string {
  const base =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173');
  return `${base.replace(/\/$/, '')}/verify-certificate/${encodeURIComponent(code)}`;
}

export interface TrainingProgramRecord {
  id: number;
  organization: number;
  branch: number | null;
  branch_code: string | null;
  branch_name: string | null;
  code: string;
  title: string;
  description: string;
  category_label: string;
  level_label: string;
  status: TrainingProgramStatus;
  status_label: string;
  pre_test_exam: number | null;
  pre_test_exam_title: string | null;
  post_test_exam: number | null;
  post_test_exam_title: string | null;
  passing_percentage: string;
  starts_at: string | null;
  ends_at: string | null;
  target_competencies: number[];
  module_count: number;
  enrollment_count: number;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export interface TrainingProgramPayload {
  branch?: number | null;
  code: string;
  title: string;
  description?: string;
  category_label?: string;
  level_label?: string;
  status?: TrainingProgramStatus;
  pre_test_exam?: number | null;
  post_test_exam?: number | null;
  passing_percentage?: string | number;
  starts_at?: string | null;
  ends_at?: string | null;
}

export interface TrainingModuleRecord {
  id: number;
  program: number;
  module_order: number;
  title: string;
  description: string;
  module_type: TrainingModuleType;
  module_type_label: string;
  exam: number | null;
  exam_title: string | null;
  min_passing_percentage: string | null;
  is_required: boolean;
  created_at: string;
  updated_at: string;
}

export interface TrainingModulePayload {
  module_order: number;
  title: string;
  description?: string;
  module_type: TrainingModuleType;
  exam?: number | null;
  min_passing_percentage?: string | number | null;
  is_required?: boolean;
}

export interface TrainingExamProgress {
  exam_id: number;
  exam_title: string;
  assessment_status: string;
  assessment_status_label: string;
  effective_disclaimer: string;
  attempt_id: number | null;
  attempt_status: string | null;
  total_score: number | null;
  max_score: number | null;
  percentage: number | null;
  meets_threshold: boolean | null;
  finished_at: string | null;
}

export interface TrainingModuleProgress {
  module_id: number;
  module_order: number;
  title: string;
  module_type: TrainingModuleType;
  module_type_label: string;
  is_required: boolean;
  is_non_cbt: boolean;
  min_passing_percentage: number | null;
  exam: TrainingExamProgress | null;
}

export interface TrainingEnrollmentRecord {
  id: number;
  organization: number;
  program: number;
  user: number;
  username: string;
  email: string;
  full_name: string;
  class_group: number | null;
  class_group_code: string | null;
  class_group_name: string | null;
  status: TrainingEnrollmentStatus;
  status_label: string;
  participant_level: string;
  pre_test_attempt: number | null;
  post_test_attempt: number | null;
  pre_test_percentage: number | null;
  post_test_percentage: number | null;
  score_delta_percentage: number | null;
  completed_required_modules: number;
  total_required_cbt_modules: number;
  notes: string;
  enrolled_at: string;
  completed_at: string | null;
  updated_at: string;
}

export interface EnrollParticipantsPayload {
  user_ids?: number[];
  class_group?: number | null;
  participant_level?: string;
  notes?: string;
}

export interface EnrollParticipantsResult {
  created_count: number;
  skipped_count: number;
  enrollments: TrainingEnrollmentRecord[];
}

export interface MyTrainingItem {
  enrollment_id: number;
  program_id: number;
  program_code: string;
  program_title: string;
  program_description: string;
  category_label: string;
  level_label: string;
  program_status: TrainingProgramStatus;
  program_status_label: string;
  passing_percentage: number;
  starts_at: string | null;
  ends_at: string | null;
  enrollment_status: TrainingEnrollmentStatus;
  enrollment_status_label: string;
  participant_level: string;
  enrolled_at: string;
  completed_at: string | null;
  pre_test: TrainingExamProgress | null;
  post_test: TrainingExamProgress | null;
  score_delta_percentage: number | null;
  completed_required_modules: number;
  total_required_cbt_modules: number;
  modules: TrainingModuleProgress[];
}

export interface LearningGainParticipantRow {
  enrollment_id: number;
  user_id: number;
  username: string;
  full_name: string;
  email: string;
  class_group_name: string | null;
  participant_level: string;
  enrollment_status: TrainingEnrollmentStatus;
  enrollment_status_label: string;
  pre_test_percentage: number | null;
  post_test_percentage: number | null;
  absolute_gain: number | null;
  normalized_gain_percentage: number | null;
  passed_post_test: boolean | null;
  completed_required_modules: number;
  total_required_cbt_modules: number;
  certificate_eligible: boolean;
  ineligibility_reasons: string[];
  active_certificate_id: number | null;
  active_certificate_code: string | null;
}

export interface TrainingLearningGainReportResponse {
  program: {
    id: number;
    code: string;
    title: string;
    category_label: string;
    level_label: string;
    status: TrainingProgramStatus;
    status_label: string;
    passing_percentage: number;
    has_pre_test: boolean;
    has_post_test: boolean;
  };
  summary: {
    total_enrollments: number;
    pre_test_completed_count: number;
    post_test_completed_count: number;
    paired_count: number;
    average_pre_test_percentage: number | null;
    average_post_test_percentage: number | null;
    average_absolute_gain: number | null;
    average_normalized_gain_percentage: number | null;
    improved_count: number;
    passed_post_test_count: number;
    pass_rate_percentage: number | null;
    certificates_issued_count: number;
  };
  participants: LearningGainParticipantRow[];
  disclaimer: string;
}

export interface InternalCertificateRecord {
  id: number;
  organization: number;
  program: number;
  enrollment: number;
  user: number;
  certificate_code: string;
  status: InternalCertificateStatus;
  status_label: string;
  is_official_certification: boolean;
  recipient_name: string;
  organization_name: string;
  program_code: string;
  program_title: string;
  category_label: string;
  level_label: string;
  pre_test_percentage: string | null;
  post_test_percentage: string | null;
  learning_gain_delta: string | null;
  signatory_name: string;
  signatory_title: string;
  effective_disclaimer: string;
  issued_at: string;
  revoked_at: string | null;
  revoked_reason: string;
}

export interface IssueCertificatesPayload {
  enrollment_ids: number[];
  signatory_name?: string;
  signatory_title?: string;
  disclaimer_text?: string;
  force?: boolean;
}

export interface IssueCertificatesResult {
  issued_count: number;
  skipped_count: number;
  failed_count: number;
  certificates: InternalCertificateRecord[];
  errors: { enrollment_id: number; message: string }[];
}

export interface PublicCertificateVerifyResponse {
  certificate_code: string;
  is_valid: boolean;
  status: InternalCertificateStatus;
  status_label: string;
  is_official_certification: boolean;
  recipient_name: string;
  organization_name: string;
  program_code: string;
  program_title: string;
  category_label: string;
  level_label: string;
  pre_test_percentage: number | null;
  post_test_percentage: number | null;
  learning_gain_delta: number | null;
  signatory_name: string;
  signatory_title: string;
  issued_at: string;
  revoked_at: string | null;
  revoked_reason: string;
  effective_disclaimer: string;
}
