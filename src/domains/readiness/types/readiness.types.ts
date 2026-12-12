export type ReadinessCategoryType =
  | 'PHYSICAL_FITNESS'
  | 'DOCUMENT_INTERVIEW'
  | 'ACADEMIC_PORTFOLIO'
  | 'HEALTH_AWARENESS'
  | 'GENERAL';

export type ReadinessMetricType = 'NUMERIC' | 'CHECKLIST' | 'GRADE_AVG';

export interface ReadinessMetricDefinition {
  id: number;
  track: number;
  code: string;
  name: string;
  metric_type: ReadinessMetricType;
  metric_type_label: string;
  unit: string;
  target_value: string | null;
  higher_is_better: boolean;
  guidance: string;
  display_order: number;
  is_active: boolean;
}

export interface ReadinessTrack {
  id: number;
  slug: string;
  title: string;
  category_type: ReadinessCategoryType;
  category_type_label: string;
  description: string;
  effective_disclaimer: string;
  is_cbt_replacement: boolean;
  is_active: boolean;
  display_order: number;
  metrics: ReadinessMetricDefinition[];
}

export interface ReadinessHistoryEntry {
  id: number;
  recorded_date: string;
  period_label: string;
  numeric_value: string | null;
  is_completed: boolean;
  notes: string;
}

export interface ReadinessMetricSummary {
  metric_id: number;
  code: string;
  name: string;
  metric_type: ReadinessMetricType;
  unit: string;
  target_value: string | null;
  higher_is_better: boolean;
  guidance: string;
  entry_count: number;
  is_completed: boolean | null;
  latest_value: string | null;
  first_value: string | null;
  best_value: string | null;
  delta_from_first: string | null;
  target_progress_pct: number | null;
  latest_recorded_date: string | null;
  history: ReadinessHistoryEntry[];
}

export interface ReadinessTrackSummary {
  track_id: number;
  slug: string;
  title: string;
  category_type: ReadinessCategoryType;
  category_type_label: string;
  is_cbt_replacement: boolean;
  effective_disclaimer: string;
  checklist_total: number;
  checklist_completed: number;
  checklist_pct: number | null;
  numeric_total: number;
  numeric_on_target: number;
  grade_avg_mean: number | null;
  metrics: ReadinessMetricSummary[];
}

export interface CreateReadinessEntryPayload {
  metric: number;
  recorded_date?: string;
  period_label?: string;
  numeric_value?: string | number | null;
  is_completed?: boolean;
  notes?: string;
}
