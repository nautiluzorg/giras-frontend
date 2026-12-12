import type { AssessmentStatus } from '@/domains/billing/types/billing.types';

export interface ExamScalingConfig {
  method?: 'LINEAR_RANGE' | 'MULTIPLIER' | '';
  min_scale?: number;
  max_scale?: number;
  multiplier?: number;
  offset?: number;
  round_to_int?: boolean;
  label?: string;
}

export interface Exam {
  id: number;
  title: string;
  description?: string;
  instructions?: string;
  category?: number | null;
  category_code?: string | null;
  category_name?: string | null;
  market_category?: number | null;
  market_category_code?: string | null;
  market_category_name?: string | null;
  education_level?: number | null;
  education_level_code?: string | null;
  education_level_name?: string | null;
  exam_type?: number | null;
  exam_type_code?: string | null;
  exam_type_name?: string | null;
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
  requires_token?: boolean;
  assessment_status?: AssessmentStatus;
  assessment_status_label?: string;
  disclaimer_text?: string;
  effective_disclaimer?: string;
  navigation_mode?: 'FREE' | 'LINEAR_LOCKED_SECTION';
  navigation_mode_label?: string;
  scaling_config?: ExamScalingConfig;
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
