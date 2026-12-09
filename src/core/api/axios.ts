import axios, { type InternalAxiosRequestConfig } from 'axios';

import { env } from '@/app/config/env';
import { useAuthStore } from '@/core/auth/authStore';

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

/** Shared HTTP transport with JWT Bearer auth and automatic 401 token refresh. */
const api = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 20_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refresh = useAuthStore.getState().refreshToken;
  if (!refresh) {
    return null;
  }

  try {
    const response = await axios.post<{ access: string }>(
      `${env.apiBaseUrl}/auth/token/refresh/`,
      { refresh },
      { timeout: 15_000, headers: { 'Content-Type': 'application/json' } },
    );
    const nextAccess = response.data.access;
    useAuthStore.getState().updateAccessToken(nextAccess);
    return nextAccess;
  } catch {
    useAuthStore.getState().clearAuth();
    return null;
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!axios.isAxiosError(error) || !error.config) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as RetryableConfig;
    const status = error.response?.status;
    const requestUrl = originalRequest.url ?? '';
    const isAuthEndpoint =
      requestUrl.includes('/auth/token/') || requestUrl.includes('/auth/token/refresh/');

    if (status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }

      const newAccess = await refreshPromise;
      if (newAccess) {
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return api(originalRequest);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
