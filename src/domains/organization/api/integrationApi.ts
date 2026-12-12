import api from '@/core/api/axios';
import type { PaginatedResponse } from '@/core/api/pagination';

export interface OrganizationAPIKey {
  id: number;
  organization: number;
  name: string;
  key_prefix: string;
  scopes: string[];
  is_active: boolean;
  expires_at: string | null;
  last_used_at: string | null;
  revoked_at: string | null;
  created_by_username: string | null;
  created_at: string;
}

export interface OrganizationAPIKeyCreated extends OrganizationAPIKey {
  plain_key: string;
}

export interface OrganizationWebhookEndpoint {
  id: number;
  organization: number;
  name: string;
  target_url: string;
  events: string[];
  is_active: boolean;
  last_delivered_at: string | null;
  last_status_code: number | null;
  created_at: string;
  updated_at: string;
}

export interface OrganizationWebhookCreated extends OrganizationWebhookEndpoint {
  signing_secret: string;
}

export interface WebhookDeliveryLog {
  id: number;
  endpoint: number;
  event_type: string;
  signature: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  http_status_code: number | null;
  response_excerpt: string;
  error_message: string;
  created_at: string;
}

export async function listOrgAPIKeys(orgId: number): Promise<OrganizationAPIKey[]> {
  const res = await api.get<OrganizationAPIKey[]>(`/organizations/${orgId}/api-keys/`);
  return res.data;
}

export async function createOrgAPIKey(
  orgId: number,
  payload: { name: string; scopes: string[] },
): Promise<OrganizationAPIKeyCreated> {
  const res = await api.post<OrganizationAPIKeyCreated>(
    `/organizations/${orgId}/api-keys/`,
    payload,
  );
  return res.data;
}

export async function revokeOrgAPIKey(orgId: number, keyId: number): Promise<OrganizationAPIKey> {
  const res = await api.post<OrganizationAPIKey>(
    `/organizations/${orgId}/api-keys/${keyId}/revoke/`,
    {},
  );
  return res.data;
}

export async function listOrgWebhooks(orgId: number): Promise<OrganizationWebhookEndpoint[]> {
  const res = await api.get<OrganizationWebhookEndpoint[]>(`/organizations/${orgId}/webhooks/`);
  return res.data;
}

export async function createOrgWebhook(
  orgId: number,
  payload: { name: string; target_url: string; events: string[] },
): Promise<OrganizationWebhookCreated> {
  const res = await api.post<OrganizationWebhookCreated>(
    `/organizations/${orgId}/webhooks/`,
    payload,
  );
  return res.data;
}

export async function deleteOrgWebhook(orgId: number, webhookId: number): Promise<void> {
  await api.delete(`/organizations/${orgId}/webhooks/${webhookId}/`);
}

export async function testPingOrgWebhook(
  orgId: number,
  webhookId: number,
  dryRun = true,
): Promise<WebhookDeliveryLog> {
  const res = await api.post<WebhookDeliveryLog>(
    `/organizations/${orgId}/webhooks/${webhookId}/test-ping/`,
    { dry_run: dryRun },
  );
  return res.data;
}

export async function listOrgWebhookDeliveries(
  orgId: number,
  webhookId: number,
): Promise<PaginatedResponse<WebhookDeliveryLog>> {
  const res = await api.get<PaginatedResponse<WebhookDeliveryLog>>(
    `/organizations/${orgId}/webhooks/${webhookId}/deliveries/`,
  );
  return res.data;
}
