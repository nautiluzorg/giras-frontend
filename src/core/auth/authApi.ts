import api from '@/core/api/axios';

import type { TokenPair, UserProfile } from './auth.types';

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

export async function fetchCurrentUser(): Promise<UserProfile> {
  const response = await api.get<UserProfile>('/auth/me/');
  return response.data;
}
