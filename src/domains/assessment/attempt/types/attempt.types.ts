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
  participant_id: number | null;
  status: AttemptStatus;
  started_at: string;
  expires_at: string | null;
  finished_at: string | null;
  remaining_seconds: number | null;
  violation_count?: number;
}

export interface AttemptSectionInfo {
  id: number;
  code: string;
  name: string;
  section_order: number;
  duration_minutes: number | null;
  passing_score: string | null;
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
}

export interface SavedAttemptResponseResult {
  id: number;
  attempt: number;
  item: number;
  selected_option: number | null;
  selected_option_ids: number[];
  answer_text: string;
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

export interface AttemptResultItem {
  item_id: number;
  question_order: number;
  section_code: string | null;
  section_name: string | null;
  question_type: QuestionType;
  question_text: string;
  weight: string;
  selected_option_id: number | null;
  selected_option_ids: number[];
  answer_text: string;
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
  items: AttemptResultItem[];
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
