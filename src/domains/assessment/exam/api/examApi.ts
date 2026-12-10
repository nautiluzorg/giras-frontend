import api from '@/core/api/axios';

import type { Exam, ExamLeaderboardEntry } from '../types/exam.types';

export interface ExamListFilters {
  category?: string;
  market_category?: string;
  education_level?: string;
  exam_type?: string;
}

export async function getExams(filters?: string | ExamListFilters): Promise<Exam[]> {
  let params: Record<string, string> | undefined;
  if (typeof filters === 'string') {
    params = filters ? { category: filters } : undefined;
  } else if (filters) {
    const cleaned: Record<string, string> = {};
    if (filters.category) cleaned.category = filters.category;
    if (filters.market_category) cleaned.market_category = filters.market_category;
    if (filters.education_level) cleaned.education_level = filters.education_level;
    if (filters.exam_type) cleaned.exam_type = filters.exam_type;
    params = Object.keys(cleaned).length > 0 ? cleaned : undefined;
  }

  const response = await api.get<Exam[]>('/exams/', { params });
  return response.data;
}

export const getExamById = async (id: number): Promise<Exam> => {
  const response = await api.get<Exam>(`/exams/${id}/`);
  return response.data;
};

export async function getExamLeaderboard(examId: number): Promise<ExamLeaderboardEntry[]> {
  const response = await api.get<ExamLeaderboardEntry[]>(`/exams/${examId}/leaderboard/`);
  return response.data;
}
