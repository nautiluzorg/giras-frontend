export type AttemptStatus = 'IN_PROGRESS' | 'SUBMITTED' | 'EXPIRED';

export type QuestionType =
  | 'SINGLE_CHOICE'
  | 'MULTIPLE_CHOICE'
  | 'TRUE_FALSE'
  | 'SHORT_ANSWER'
  | 'ESSAY'
  | 'NUMERICAL'
  | 'MATCHING'
  | 'PASSAGE_BASED';

export interface Attempt {
  id: number;
  exam: number;
  assessment_revision: number | null;
  exam_session?: number | null;
  organization?: number | null;
  class_group?: number | null;
  participant_id: number | null;
  status: AttemptStatus;
  started_at: string;
  expires_at: string | null;
  finished_at: string | null;
  last_activity_at?: string | null;
  extra_time_minutes?: number;
  remaining_seconds: number | null;
  violation_count?: number;
}

export interface StartAttemptOptions {
  access_token?: string;
  session_id?: number | null;
  resume_if_active?: boolean;
}

export interface AttemptSectionInfo {
  id: number;
  code: string;
  name: string;
  section_order: number;
  duration_minutes: number | null;
  passing_score: string | null;
  scoring_method?: 'STANDARD' | 'OPTION_SCORE' | 'PENALTY';
  penalty_per_wrong?: string;
}

export interface AttemptStimulusInfo {
  id: number;
  title: string;
  content: string;
  media_url: string;
}

export interface AttemptOptionSnapshot {
  id: number;
  option_text: string;
  media_url?: string;
  order: number;
}

export interface AttemptSavedResponse {
  id: number;
  selected_option_id: number | null;
  selected_option_ids: number[];
  answer_text: string;
  is_marked_for_review?: boolean;
  answered_at: string;
}

export interface AttemptQuestionSnapshot {
  id: number;
  question_text: string;
  media_url?: string;
  question_type: QuestionType;
  order: number;
  weight: string;
  section?: AttemptSectionInfo | null;
  stimulus?: AttemptStimulusInfo | null;
  options: AttemptOptionSnapshot[];
  saved_response: AttemptSavedResponse | null;
}

export interface SaveAttemptResponsePayload {
  item_id: number;
  selected_option_id?: number | null;
  selected_option_ids?: number[] | null;
  answer_text?: string;
  is_marked_for_review?: boolean;
}

export interface SavedAttemptResponseResult {
  id: number;
  attempt: number;
  item: number;
  selected_option: number | null;
  selected_option_ids: number[];
  answer_text: string;
  is_marked_for_review?: boolean;
  answered_at: string;
}

export interface AttemptScore {
  total_score: string;
  max_score: string;
  percentage: string;
  is_passed: boolean | null;
  scaled_score: string | null;
  calculation_version: string;
  calculated_at: string;
}

export interface AttemptSectionScore {
  section: number;
  section_code: string;
  section_name: string;
  section_order: number;
  total_score: string;
  max_score: string;
  percentage: string;
  passing_score: string | null;
  is_passed: boolean | null;
}

export interface SubmitAttemptResponse {
  attempt: Attempt;
  score: AttemptScore;
  section_scores: AttemptSectionScore[];
}

export interface DiagnosticMetricBase {
  total_items: number;
  answered_items: number;
  correct_items: number;
  total_score: number;
  max_score: number;
  percentage: number;
  accuracy_percentage: number;
}

export interface SubjectDiagnosticItem extends DiagnosticMetricBase {
  subject_id: number;
  subject_code: string;
  subject_name: string;
}

export interface TopicDiagnosticItem extends DiagnosticMetricBase {
  topic_id: number;
  topic_name: string;
  subject_id: number;
  subject_name: string;
}

export interface CompetencyDiagnosticItem extends DiagnosticMetricBase {
  competency_id: number;
  competency_code: string;
  competency_name: string;
}

export interface AttemptResultItem {
  item_id: number;
  question_order: number;
  section_code: string | null;
  section_name: string | null;
  subject_name?: string | null;
  topic_name?: string | null;
  competency_names?: string[];
  question_type: QuestionType;
  question_text: string;
  weight: string;
  selected_option_id: number | null;
  selected_option_ids: number[];
  answer_text: string;
  is_marked_for_review?: boolean;
  is_correct: boolean | null;
  score: string;
  graded_at: string | null;
  grading_notes: string;
  explanation: string;
}

export interface AttemptResultResponse {
  attempt: Attempt;
  score: AttemptScore;
  section_scores: AttemptSectionScore[];
  subject_diagnostics?: SubjectDiagnosticItem[];
  topic_diagnostics?: TopicDiagnosticItem[];
  competency_diagnostics?: CompetencyDiagnosticItem[];
  items: AttemptResultItem[];
}

export type QuestionIssueType =
  | 'TYPO'
  | 'WRONG_KEY'
  | 'AMBIGUOUS'
  | 'EXPLANATION_ERROR'
  | 'MEDIA_BROKEN'
  | 'SOURCE_COPYRIGHT'
  | 'OTHER';

export interface ReportQuestionIssuePayload {
  attempt_id: number;
  assessment_item_id: number;
  issue_type: QuestionIssueType;
  description: string;
}

export interface MyAttemptHistoryItem {
  id: number;
  exam: number;
  exam_title: string;
  category_code: string | null;
  assessment_revision: number | null;
  status: AttemptStatus;
  started_at: string;
  expires_at: string | null;
  finished_at: string | null;
  violation_count?: number;
  score: AttemptScore | null;
}

export type ProctoringEventType =
  | 'TAB_SWITCH'
  | 'WINDOW_BLUR'
  | 'FULLSCREEN_EXIT'
  | 'COPY_ATTEMPT'
  | 'CONTEXT_MENU'
  | 'MULTIPLE_SESSION'
  | 'FULLSCREEN_ENTER';

export interface ProctoringEventRecordResponse {
  event: {
    id: number;
    event_type: ProctoringEventType;
    is_violation: boolean;
    occurred_at: string;
  } | null;
  violation_count: number;
  max_violations: number;
  auto_submitted: boolean;
  attempt_status: AttemptStatus;
  session_conflict: boolean;
}

export interface ExamProctoringSummaryItem {
  attempt_id: number;
  participant_id: number | null;
  username: string;
  full_name: string;
  institution_name: string;
  status: AttemptStatus;
  violation_count: number;
  event_breakdown: Record<string, number>;
  percentage: string | null;
  last_event_at: string | null;
  started_at: string;
  finished_at: string | null;
}

export interface DashboardLatestAttempt {
  attempt_id: number;
  exam_id: number;
  exam_title: string;
  category_code: string;
  total_score: number;
  max_score: number;
  percentage: number;
  is_passed: boolean | null;
  finished_at: string | null;
}

export interface DashboardLatestRank {
  rank: number;
  total_participants: number;
  percentile: number;
  exam_title: string;
}

export interface DashboardScoreTrendItem {
  attempt_id: number;
  exam_title: string;
  total_score: number;
  max_score: number;
  percentage: number;
  is_passed: boolean | null;
  finished_at: string | null;
}

export interface DashboardSectionDiagnostic {
  section_code: string;
  section_name: string;
  attempts_count: number;
  avg_percentage: number;
  latest_score: number;
  max_score: number;
  passing_score: number | null;
  passed_count: number;
}

export interface DashboardAvailableExam {
  id: number;
  title: string;
  duration: number;
  category_code: string;
  is_free: boolean;
  is_enrolled: boolean;
}

export interface DashboardActivePackage {
  invoice_number: string;
  package_id: number;
  package_title: string;
  exam_count: number;
  duration_days: number;
  paid_at: string;
}

export interface DashboardLeaderboardEntry {
  rank: number;
  attempt_id: number;
  display_name: string;
  total_score: number;
  max_score: number;
  percentage: number;
  is_passed: boolean | null;
  is_me: boolean;
}

export interface ParticipantDashboardSummary {
  kpis: {
    completed_attempts: number;
    in_progress_attempts: number;
    active_attempt_id: number | null;
    active_attempt_exam_title: string;
    passed_attempts: number;
    average_percentage: number | null;
    total_answered_questions: number;
    total_correct_questions: number;
    latest_attempt: DashboardLatestAttempt | null;
    latest_rank: DashboardLatestRank | null;
  };
  score_trend: DashboardScoreTrendItem[];
  section_diagnostics: DashboardSectionDiagnostic[];
  subject_diagnostics?: SubjectDiagnosticItem[];
  topic_diagnostics?: TopicDiagnosticItem[];
  competency_diagnostics?: CompetencyDiagnosticItem[];
  weakest_topics?: TopicDiagnosticItem[];
  available_exams: DashboardAvailableExam[];
  active_packages: DashboardActivePackage[];
  latest_leaderboard: {
    exam_id: number;
    exam_title: string;
    total_participants: number;
    entries: DashboardLeaderboardEntry[];
  } | null;
}
