import { create } from 'zustand';

import type { RoleName, UserProfile } from './auth.types';

const ACCESS_KEY = 'giras_access_token';
const REFRESH_KEY = 'giras_refresh_token';
const STORAGE_MODE_KEY = 'giras_auth_storage';

function readInitialToken(key: string): string | null {
  try {
    return window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function persistTokens(access: string, refresh: string, remember: boolean) {
  try {
    window.localStorage.removeItem(ACCESS_KEY);
    window.localStorage.removeItem(REFRESH_KEY);
    window.sessionStorage.removeItem(ACCESS_KEY);
    window.sessionStorage.removeItem(REFRESH_KEY);

    const storage = remember ? window.localStorage : window.sessionStorage;
    storage.setItem(ACCESS_KEY, access);
    storage.setItem(REFRESH_KEY, refresh);
    window.localStorage.setItem(STORAGE_MODE_KEY, remember ? 'local' : 'session');
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function clearPersistedTokens() {
  try {
    window.localStorage.removeItem(ACCESS_KEY);
    window.localStorage.removeItem(REFRESH_KEY);
    window.localStorage.removeItem(STORAGE_MODE_KEY);
    window.sessionStorage.removeItem(ACCESS_KEY);
    window.sessionStorage.removeItem(REFRESH_KEY);
  } catch {
    // Ignore storage errors
  }
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: UserProfile | null;
  isHydrating: boolean;
  setTokens: (access: string, refresh: string, remember?: boolean) => void;
  updateAccessToken: (access: string, nextRefresh?: string) => void;
  setUser: (user: UserProfile | null) => void;
  setHydrating: (hydrating: boolean) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: readInitialToken(ACCESS_KEY),
  refreshToken: readInitialToken(REFRESH_KEY),
  user: null,
  isHydrating: false,

  setTokens: (access, refresh, remember = true) => {
    persistTokens(access, refresh, remember);
    set({ accessToken: access, refreshToken: refresh });
  },

  updateAccessToken: (access, nextRefresh) => {
    const currentRefresh = get().refreshToken;
    // Guard against logout-vs-refresh race: never resurrect a cleared session.
    if (!currentRefresh) {
      return;
    }
    const effectiveRefresh = nextRefresh || currentRefresh;
    const isLocal = (() => {
      try {
        return window.localStorage.getItem(STORAGE_MODE_KEY) !== 'session';
      } catch {
        return true;
      }
    })();
    persistTokens(access, effectiveRefresh, isLocal);
    set({ accessToken: access, refreshToken: effectiveRefresh });
  },

  setUser: (user) => set({ user }),

  setHydrating: (isHydrating) => set({ isHydrating }),

  clearAuth: () => {
    clearPersistedTokens();
    set({
      accessToken: null,
      refreshToken: null,
      user: null,
      isHydrating: false,
    });
  },
}));

export function userHasAnyRole(user: UserProfile | null, roles: RoleName[]): boolean {
  if (!user) return false;
  if (user.is_superuser) return true;
  return user.roles.some((role) => roles.includes(role));
}
