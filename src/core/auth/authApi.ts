import api from '@/core/api/axios';

import type {
  RegisterPayload,
  RegisterResponse,
  TokenPair,
  UpdateMyProfilePayload,
  UserProfile,
} from './auth.types';

export async function loginWithPassword(
  username: string,
  password: string,
): Promise<TokenPair> {
  const response = await api.post<TokenPair>('/auth/token/', {
    username,
    password,
  });
  return response.data;
}

export async function registerParticipant(
  payload: RegisterPayload,
): Promise<RegisterResponse> {
  const response = await api.post<RegisterResponse>('/auth/register/', payload);
  return response.data;
}

export async function fetchCurrentUser(): Promise<UserProfile> {
  const response = await api.get<UserProfile>('/auth/me/');
  return response.data;
}

export async function updateMyProfile(payload: UpdateMyProfilePayload): Promise<UserProfile> {
  const response = await api.patch<UserProfile>('/auth/me/', payload);
  return response.data;
}

export async function uploadMyAvatar(file: File): Promise<UserProfile> {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post<UserProfile>('/auth/me/avatar/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function deleteMyAvatar(): Promise<UserProfile> {
  const response = await api.delete<UserProfile>('/auth/me/avatar/');
  return response.data;
}

export async function verifyEmail(uid: string, token: string): Promise<{ detail: string; user: UserProfile }> {
  const response = await api.post<{ detail: string; user: UserProfile }>('/auth/verify-email/', {
    uid,
    token,
  });
  return response.data;
}

export async function resendVerificationEmail(): Promise<{ detail: string }> {
  const response = await api.post<{ detail: string }>('/auth/resend-verification/', {});
  return response.data;
}

export async function requestPasswordReset(email: string): Promise<{ detail: string }> {
  const response = await api.post<{ detail: string }>('/auth/password-reset/', { email });
  return response.data;
}

export async function confirmPasswordReset(
  uid: string,
  token: string,
  new_password: string,
): Promise<{ detail: string }> {
  const response = await api.post<{ detail: string }>('/auth/password-reset/confirm/', {
    uid,
    token,
    new_password,
  });
  return response.data;
}

export async function changePassword(
  old_password: string,
  new_password: string,
): Promise<{ detail: string }> {
  const response = await api.post<{ detail: string }>('/auth/change-password/', {
    old_password,
    new_password,
  });
  return response.data;
}

export async function deactivateAccount(password: string): Promise<{ detail: string }> {
  const response = await api.post<{ detail: string }>('/auth/deactivate-account/', {
    password,
  });
  return response.data;
}

export async function logoutSession(refreshToken: string | null): Promise<void> {
  if (!refreshToken) return;
  try {
    await api.post('/auth/logout/', { refresh: refreshToken });
  } catch {
    // Best-effort server revocation; always clear local session regardless
  }
}

export async function exportMyPersonalData(): Promise<Record<string, unknown>> {
  const response = await api.get<Record<string, unknown>>('/auth/me/export-data/');
  return response.data;
}
