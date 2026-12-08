import { StrictMode, act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ProtectedRoute } from '../AuthGuard';
import * as authApi from '../authApi';
import type { UserProfile } from '../auth.types';
import { useAuthStore } from '../authStore';

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

describe('ProtectedRoute session hydration', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    useAuthStore.getState().clearAuth();
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    vi.restoreAllMocks();
  });

  it('hydrates user profile under React StrictMode without deadlocking', async () => {
    const mockProfile: UserProfile = {
      id: 4,
      username: 'peserta_demo',
      email: 'peserta@giras.local',
      is_superuser: false,
      roles: ['Participant'],
    };

    const fetchSpy = vi
      .spyOn(authApi, 'fetchCurrentUser')
      .mockResolvedValue(mockProfile);

    useAuthStore.getState().setTokens('valid-access-token', 'valid-refresh-token', true);

    await act(async () => {
      root.render(
        <StrictMode>
          <MemoryRouter initialEntries={['/app']}>
            <Routes>
              <Route path="/login" element={<div>Login Page</div>} />
              <Route
                path="/app"
                element={
                  <ProtectedRoute>
                    <div>Dashboard Peserta</div>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </MemoryRouter>
        </StrictMode>,
      );
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(container.textContent).toContain('Dashboard Peserta');
    expect(useAuthStore.getState().user?.username).toBe('peserta_demo');
    expect(useAuthStore.getState().isHydrating).toBe(false);
  });

  it('clears auth and redirects to /login when session verification fails', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockRejectedValue(new Error('401 Unauthorized'));
    useAuthStore.getState().setTokens('expired-token', 'expired-refresh', true);

    await act(async () => {
      root.render(
        <StrictMode>
          <MemoryRouter initialEntries={['/app']}>
            <Routes>
              <Route path="/login" element={<div>Login Page</div>} />
              <Route
                path="/app"
                element={
                  <ProtectedRoute>
                    <div>Dashboard Peserta</div>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </MemoryRouter>
        </StrictMode>,
      );
    });

    expect(container.textContent).toContain('Login Page');
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().isHydrating).toBe(false);
  });
});
