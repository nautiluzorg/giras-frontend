import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAuthStore } from '@/core/auth/authStore';
import {
  getOrgRoleLabel,
  hasOrgRole,
  ORG_HR_ROLES,
  ORG_TRAINER_ROLES,
} from '@/domains/organization/types/organization.types';

import * as corporateApi from '../api/corporateApi';
import PublicInvitationPage from '../pages/PublicInvitationPage';
import {
  buildPublicInvitationUrl,
  getCandidateStatusColor,
  getFitBandColor,
  getInvitationStatusColor,
  type PublicInvitationDetail,
} from '../types/corporate.types';

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

describe('Corporate domain helpers & Phase 3 role sync', () => {
  it('recognizes HR_RECRUITER and TRAINER roles with proper scoping', () => {
    expect(hasOrgRole('HR_RECRUITER', ORG_HR_ROLES)).toBe(true);
    expect(hasOrgRole('TRAINER', ORG_HR_ROLES)).toBe(false);
    expect(hasOrgRole('TRAINER', ORG_TRAINER_ROLES)).toBe(true);
    expect(hasOrgRole('HR_RECRUITER', ORG_TRAINER_ROLES)).toBe(false);
    expect(getOrgRoleLabel('HR_RECRUITER')).toBe('HR / Recruiter');
    expect(getOrgRoleLabel('TRAINER')).toBe('Instruktur / Trainer');
  });

  it('builds public invitation URL and maps status colors accurately', () => {
    expect(buildPublicInvitationUrl('tok-abc', 'https://giras.id/')).toBe(
      'https://giras.id/invite/tok-abc',
    );
    expect(getCandidateStatusColor('HIRED')).toBe('success');
    expect(getCandidateStatusColor('REJECTED')).toBe('error');
    expect(getInvitationStatusColor('COMPLETED')).toBe('success');
    expect(getInvitationStatusColor('REVOKED')).toBe('error');
    expect(getFitBandColor('HIGH_FIT')).toBe('success');
    expect(getFitBandColor('NEEDS_REVIEW')).toBe('warning');
  });
});

describe('PublicInvitationPage', () => {
  let container: HTMLDivElement;
  let root: Root;

  const baseInvitation: PublicInvitationDetail = {
    token: 'inv-token-123',
    status: 'OPENED',
    status_label: 'Sudah Dibuka',
    organization_name: 'PT Manufaktur Nusantara',
    requisition_code: 'OP-2026',
    requisition_title: 'Operator Produksi',
    stage_name: 'Tes Numerik & K3',
    stage_instructions: 'Pastikan koneksi stabil sebelum memulai.',
    exam_id: 12,
    exam_title: 'Asesmen Operator Produksi',
    exam_duration: 45,
    assessment_status_label: 'Asesmen Buatan Organisasi',
    effective_disclaimer:
      'Asesmen ini diselenggarakan secara internal oleh organisasi dan bukan ujian resmi pemerintah.',
    candidate_name: 'Andi Pratama',
    expires_at: '2026-12-30T10:00:00Z',
    is_expired: false,
    requires_login: false,
    attempt_id: null,
  };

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

  async function renderInvitationPage(token = 'inv-token-123') {
    const qc = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    await act(async () => {
      root.render(
        <QueryClientProvider client={qc}>
          <MemoryRouter initialEntries={[`/invite/${token}`]}>
            <Routes>
              <Route path="/invite/:token" element={<PublicInvitationPage />} />
              <Route path="/login" element={<div>Halaman Login GIRAS</div>} />
              <Route path="/attempts/:attemptId" element={<div>Ruang CBT Attempt #77</div>} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>,
      );
    });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 25));
    });
  }

  it('displays invitation details + Bagian 14 disclaimer and auto-provisions JWT on start', async () => {
    vi.spyOn(corporateApi, 'getPublicInvitation').mockResolvedValue(baseInvitation);
    const startSpy = vi.spyOn(corporateApi, 'startPublicInvitation').mockResolvedValue({
      attempt: {
        id: 77,
        exam: 12,
        assessment_revision: 5,
        participant_id: 99,
        status: 'IN_PROGRESS',
        started_at: '2026-12-12T10:00:00Z',
        expires_at: '2026-12-12T10:45:00Z',
        finished_at: null,
        remaining_seconds: 2700,
      },
      invitation_status: 'STARTED',
      created: true,
      access: 'cand-jwt-access',
      refresh: 'cand-jwt-refresh',
      user: {
        id: 99,
        username: 'cand_andi',
        email: 'andi@example.com',
        is_superuser: false,
        roles: ['Participant'],
      },
    });

    await renderInvitationPage();

    expect(container.textContent).toContain('Andi Pratama');
    expect(container.textContent).toContain('PT Manufaktur Nusantara');
    expect(container.textContent).toContain('bukan ujian resmi pemerintah');

    const startBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Mulai Tes CBT Sekarang'),
    );
    expect(startBtn).toBeDefined();

    await act(async () => {
      startBtn?.click();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(startSpy).toHaveBeenCalledWith('inv-token-123');
    expect(useAuthStore.getState().accessToken).toBe('cand-jwt-access');
    expect(useAuthStore.getState().user?.username).toBe('cand_andi');
    expect(container.textContent).toContain('Ruang CBT Attempt #77');
  });

  it('prompts existing registered user to login before starting (anti-takeover guard)', async () => {
    vi.spyOn(corporateApi, 'getPublicInvitation').mockResolvedValue({
      ...baseInvitation,
      requires_login: true,
    });

    await renderInvitationPage();

    expect(container.textContent).toContain('sudah terdaftar pada akun GIRAS');
    const loginBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Masuk Akun GIRAS'),
    );
    expect(loginBtn).toBeDefined();

    await act(async () => {
      loginBtn?.click();
    });
    expect(container.textContent).toContain('Halaman Login GIRAS');
  });

  it('blocks starting when invitation is REVOKED', async () => {
    vi.spyOn(corporateApi, 'getPublicInvitation').mockResolvedValue({
      ...baseInvitation,
      status: 'REVOKED',
      status_label: 'Dibatalkan',
    });

    await renderInvitationPage();

    expect(container.textContent).toContain('telah dibatalkan oleh pihak penyelenggara');
    const startBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Mulai Tes CBT'),
    );
    expect(startBtn).toBeUndefined();
  });
});
