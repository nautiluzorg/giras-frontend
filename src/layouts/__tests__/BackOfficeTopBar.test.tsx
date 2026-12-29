import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAuthStore } from '@/core/auth/authStore';

import BackOfficeTopBar from '../BackOfficeTopBar';

vi.mock('@/core/auth/authApi', () => ({
  logoutSession: vi.fn().mockResolvedValue(undefined),
}));

describe('BackOfficeTopBar', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    useAuthStore.setState({
      accessToken: 'token',
      refreshToken: 'refresh',
      user: {
        id: 1,
        username: 'admin_demo',
        email: 'admin@giras.id',
        is_superuser: false,
        roles: ['Admin'],
        profile: {
          full_name: 'Admin GIRAS',
          phone_number: '',
          target_assessment: 'GENERAL',
          province: '',
          city: '',
          institution_name: '',
          email_verified: true,
          email_verified_at: null,
          allow_public_ranking: false,
          privacy_consent_accepted_at: null,
          privacy_policy_version: '1.0',
        },
      },
    });
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('renders Back Office context without public participant navigation menus', async () => {
    const queryClient = new QueryClient();

    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={['/staff/questions']}>
            <BackOfficeTopBar onOpenAppSidebar={vi.fn()} />
          </MemoryRouter>
        </QueryClientProvider>,
      );
    });

    expect(container.textContent).toContain('Back Office');
    expect(container.textContent).toContain('Bank Soal & Review');
    expect(container.textContent).toContain('Admin GIRAS');

    // Public marketing menus must NOT appear in back-office top bar
    expect(container.textContent).not.toContain('Beranda');
    expect(container.textContent).not.toContain('Paket Ujian');
    expect(container.textContent).not.toContain('Kategori');
    expect(container.textContent).not.toContain('Fitur');
    expect(container.textContent).not.toContain('Solusi Institusi');
  });
});
