export interface Exam {
  id: number;
  title: string;
  description?: string;
  category?: number | null;
  category_code?: string | null;
  category_name?: string | null;
  duration: number;
  is_active: boolean;
  available_from?: string | null;
  available_until?: string | null;
  max_attempts?: number;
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
}

export interface ExamLeaderboardEntry {
  rank: number;
  attempt_id: number;
  participant_id: number | null;
  username: string;
  total_score: string;
  max_score: string;
  percentage: string;
  is_passed: boolean | null;
  finished_at: string | null;
}
