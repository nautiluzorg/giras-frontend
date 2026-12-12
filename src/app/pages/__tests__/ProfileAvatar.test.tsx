import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAuthStore } from '@/core/auth/authStore';
import type { UserProfile } from '@/core/auth/auth.types';

const uploadMyAvatarMock = vi.fn();
const deleteMyAvatarMock = vi.fn();

vi.mock('@/core/auth/authApi', () => ({
  changePassword: vi.fn(),
  deactivateAccount: vi.fn(),
  deleteMyAvatar: (...args: unknown[]) => deleteMyAvatarMock(...args),
  exportMyPersonalData: vi.fn(),
  fetchCurrentUser: vi.fn(),
  resendVerificationEmail: vi.fn(),
  updateMyProfile: vi.fn(),
  uploadMyAvatar: (...args: unknown[]) => uploadMyAvatarMock(...args),
}));

vi.mock('@/domains/assessment/catalog/hooks/useCatalogTaxonomy', () => ({
  useCatalogTaxonomy: () => ({
    data: {
      market_categories: [],
      education_levels: [],
      exam_categories: [],
      exam_types: [],
    },
    isLoading: false,
  }),
}));

import ProfilePage from '../ProfilePage';

function makeUser(avatarUrl = ''): UserProfile {
  return {
    id: 42,
    username: 'peserta_foto',
    email: 'peserta@example.com',
    is_superuser: false,
    roles: ['Participant'],
    profile: {
      full_name: 'Peserta Uji Foto',
      avatar_url: avatarUrl,
      phone_number: '08123456789',
      target_assessment: 'GENERAL',
      province: 'Jawa Barat',
      city: 'Bandung',
      institution_name: 'SMA 1',
      email_verified: true,
      email_verified_at: '2026-12-01T00:00:00Z',
      allow_public_ranking: true,
      privacy_consent_accepted_at: '2026-12-01T00:00:00Z',
      privacy_policy_version: '1.0',
    },
  };
}

describe('ProfilePage participant avatar upload & delete', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.clearAllMocks();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    useAuthStore.setState({
      user: makeUser(''),
      accessToken: 'token',
      refreshToken: 'refresh',
    });
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('uploads a valid image and updates authStore avatar_url', async () => {
    const updated = makeUser('http://127.0.0.1:8000/media/avatars/2026/12/test.webp');
    uploadMyAvatarMock.mockResolvedValueOnce(updated);

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <ProfilePage />
          </MemoryRouter>
        </QueryClientProvider>,
      );
    });

    expect(container.textContent).toContain('Foto Profil Peserta');
    expect(container.textContent).toContain('Unggah Foto');

    const fileInput = container.querySelector(
      'input[type="file"][aria-label="Pilih file foto profil"]',
    ) as HTMLInputElement;
    expect(fileInput).not.toBeNull();

    const file = new File([new Uint8Array([1, 2, 3, 4])], 'avatar.png', { type: 'image/png' });
    Object.defineProperty(fileInput, 'files', { value: [file], configurable: true });

    await act(async () => {
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 30));
    });

    expect(uploadMyAvatarMock).toHaveBeenCalledWith(file);
    expect(useAuthStore.getState().user?.profile?.avatar_url).toBe(
      'http://127.0.0.1:8000/media/avatars/2026/12/test.webp',
    );
    expect(container.textContent).toContain('Foto profil berhasil diperbarui.');
    expect(container.textContent).toContain('Hapus Foto');
  });

  it('deletes existing avatar when clicking Hapus Foto', async () => {
    useAuthStore.setState({
      user: makeUser('http://127.0.0.1:8000/media/avatars/2026/12/existing.webp'),
    });
    deleteMyAvatarMock.mockResolvedValueOnce(makeUser(''));

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <ProfilePage />
          </MemoryRouter>
        </QueryClientProvider>,
      );
    });

    const deleteBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Hapus Foto'),
    );
    expect(deleteBtn).toBeDefined();

    await act(async () => {
      deleteBtn?.click();
      await new Promise((r) => setTimeout(r, 30));
    });

    expect(deleteMyAvatarMock).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().user?.profile?.avatar_url).toBe('');
    expect(container.textContent).toContain('Foto profil berhasil dihapus.');
  });
});
