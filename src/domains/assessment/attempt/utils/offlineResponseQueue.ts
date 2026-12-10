import axios from 'axios';

import type { SaveAttemptResponsePayload } from '../types/attempt.types';

const STORAGE_PREFIX = 'giras_pending_responses_';

function storageKey(attemptId: number): string {
  return `${STORAGE_PREFIX}${attemptId}`;
}

export function loadPendingResponses(
  attemptId: number,
): Record<number, SaveAttemptResponsePayload> {
  if (!attemptId) return {};
  try {
    const raw = window.localStorage.getItem(storageKey(attemptId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SaveAttemptResponsePayload>;
    const normalized: Record<number, SaveAttemptResponsePayload> = {};
    for (const [key, value] of Object.entries(parsed)) {
      const id = Number(key);
      if (!Number.isNaN(id) && value && typeof value.item_id === 'number') {
        normalized[id] = value;
      }
    }
    return normalized;
  } catch {
    return {};
  }
}

function persistPendingResponses(
  attemptId: number,
  queue: Record<number, SaveAttemptResponsePayload>,
): void {
  if (!attemptId) return;
  try {
    if (Object.keys(queue).length === 0) {
      window.localStorage.removeItem(storageKey(attemptId));
    } else {
      window.localStorage.setItem(storageKey(attemptId), JSON.stringify(queue));
    }
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function enqueuePendingResponse(
  attemptId: number,
  payload: SaveAttemptResponsePayload,
): Record<number, SaveAttemptResponsePayload> {
  const current = loadPendingResponses(attemptId);
  const existing = current[payload.item_id];
  const merged: SaveAttemptResponsePayload = existing
    ? { ...existing, ...payload }
    : payload;
  const next: Record<number, SaveAttemptResponsePayload> = {
    ...current,
    [payload.item_id]: merged,
  };
  persistPendingResponses(attemptId, next);
  return next;
}

export function removePendingResponse(
  attemptId: number,
  itemId: number,
): Record<number, SaveAttemptResponsePayload> {
  const current = loadPendingResponses(attemptId);
  if (!(itemId in current)) return current;
  const next = { ...current };
  delete next[itemId];
  persistPendingResponses(attemptId, next);
  return next;
}

export function clearPendingResponses(attemptId: number): void {
  if (!attemptId) return;
  try {
    window.localStorage.removeItem(storageKey(attemptId));
  } catch {
    // Ignore storage errors
  }
}

export function isRetryableNetworkError(err: unknown): boolean {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return true;
  }
  if (axios.isAxiosError(err)) {
    if (!err.response) {
      return true;
    }
    const status = err.response.status;
    return status >= 500 || status === 408 || status === 429;
  }
  return false;
}
