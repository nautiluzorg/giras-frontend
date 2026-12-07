import api from '@/core/api/axios';

import type { Exam, ExamLeaderboardEntry } from '../types/exam.types';

export async function getExams(category?: string): Promise<Exam[]> {
  const response = await api.get<Exam[]>('/exams/', {
    params: category ? { category } : undefined,
  });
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
