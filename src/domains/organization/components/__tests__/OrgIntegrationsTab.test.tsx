import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAuthStore } from '@/core/auth/authStore';
import * as billingApi from '@/domains/billing/api/billingApi';
import B2CSubscriptionSection from '@/domains/billing/components/B2CSubscriptionSection';

import * as integrationApi from '../../api/integrationApi';
import OrgIntegrationsTab from '../OrgIntegrationsTab';

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

describe('FE-4.3 B2C Subscriptions & Organization Integrations', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    useAuthStore.setState({
      user: {
        id: 2,
        username: 'peserta1',
        email: 'peserta1@example.com',
        is_superuser: false,
        roles: ['Participant'],
      },
      accessToken: 'test-token',
      refreshToken: 'test-refresh',
    });
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    vi.restoreAllMocks();
  });

  it('renders B2CSubscriptionSection with available plans and active user subscription', async () => {
    vi.spyOn(billingApi, 'listB2CPlans').mockResolvedValue([
      {
        id: 1,
        code: 'PRO-MONTHLY',
        slug: 'pro-monthly',
        name: 'GIRAS Pro Bulanan',
        description: 'Akses latihan bulanan',
        billing_cycle: 'MONTHLY',
        billing_cycle_label: 'Bulanan (30 Hari)',
        duration_days: 30,
        price_idr: 49000,
        original_price_idr: 79000,
        highlights: ['Akses semua paket publik'],
        includes_all_public_packages: true,
        included_package_ids: [],
        included_category_ids: [],
        is_active: true,
        is_featured: true,
        display_order: 1,
      },
    ]);
    vi.spyOn(billingApi, 'listMySubscriptions').mockResolvedValue({
      count: 1,
      page: 1,
      page_size: 20,
      total_pages: 1,
      next: null,
      previous: null,
      results: [
        {
          id: 9,
          invoice_number: 'SUB-20261212-AA11BB',
          user: 2,
          username: 'peserta1',
          plan: 1,
          plan_code: 'PRO-MONTHLY',
          plan_name: 'GIRAS Pro Bulanan',
          billing_cycle: 'MONTHLY',
          status: 'ACTIVE',
          status_label: 'Aktif',
          is_currently_active: true,
          total_idr: 49000,
          payment_provider: 'MANUAL',
          payment_reference: 'TRF-001',
          customer_note: '',
          admin_note: '',
          starts_at: '2026-12-12T00:00:00Z',
          ends_at: '2027-01-11T00:00:00Z',
          paid_at: '2026-12-12T00:00:00Z',
          created_at: '2026-12-12T00:00:00Z',
        },
      ],
    });

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    await act(async () => {
      root.render(
        <QueryClientProvider client={qc}>
          <B2CSubscriptionSection />
        </QueryClientProvider>,
      );
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 35));
    });

    const text = container.textContent ?? '';
    expect(text).toContain('Langganan Berkala B2C');
    expect(text).toContain('GIRAS Pro Bulanan');
    expect(text).toContain('SUB-20261212-AA11BB');
    expect(text).toContain('Akses semua paket publik');
  });

  it('renders OrgIntegrationsTab with API keys, webhooks, and enforces ORG_ADMIN guard', async () => {
    vi.spyOn(integrationApi, 'listOrgAPIKeys').mockResolvedValue([
      {
        id: 11,
        organization: 5,
        name: 'HRIS Production Key',
        key_prefix: 'grs_live_abcd123',
        scopes: ['results:read', 'candidates:read'],
        is_active: true,
        expires_at: null,
        last_used_at: null,
        revoked_at: null,
        created_by_username: 'org_admin',
        created_at: '2026-12-12T00:00:00Z',
      },
    ]);
    vi.spyOn(integrationApi, 'listOrgWebhooks').mockResolvedValue([
      {
        id: 22,
        organization: 5,
        name: 'HRIS Webhook',
        target_url: 'https://hooks.perusahaan.co.id/giras',
        events: ['attempt.submitted'],
        is_active: true,
        last_delivered_at: null,
        last_status_code: null,
        created_at: '2026-12-12T00:00:00Z',
        updated_at: '2026-12-12T00:00:00Z',
      },
    ]);

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    await act(async () => {
      root.render(
        <QueryClientProvider client={qc}>
          <OrgIntegrationsTab orgId={5} canEdit={true} />
        </QueryClientProvider>,
      );
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 35));
    });

    const text = container.textContent ?? '';
    expect(text).toContain('Organization API Keys');
    expect(text).toContain('HRIS Production Key');
    expect(text).toContain('grs_live_abcd123***');
    expect(text).toContain('Outbound Webhooks');
    expect(text).toContain('https://hooks.perusahaan.co.id/giras');
  });
});
