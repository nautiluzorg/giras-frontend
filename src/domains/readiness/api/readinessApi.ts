import api from '@/core/api/axios';
import type { PaginatedResponse } from '@/core/api/pagination';

import type {
  CreateReadinessEntryPayload,
  ReadinessTrack,
  ReadinessTrackSummary,
} from '../types/readiness.types';

export async function listReadinessTracks(): Promise<PaginatedResponse<ReadinessTrack>> {
  const res = await api.get<PaginatedResponse<ReadinessTrack>>('/readiness/tracks/', {
    params: { page_size: 50 },
  });
  return res.data;
}

export async function getReadinessTrackSummary(trackId: number): Promise<ReadinessTrackSummary> {
  const res = await api.get<ReadinessTrackSummary>(`/readiness/tracks/${trackId}/summary/`);
  return res.data;
}

export async function createReadinessEntry(payload: CreateReadinessEntryPayload) {
  const res = await api.post('/readiness/entries/', payload);
  return res.data;
}

export async function deleteReadinessEntry(entryId: number): Promise<void> {
  await api.delete(`/readiness/entries/${entryId}/`);
}
