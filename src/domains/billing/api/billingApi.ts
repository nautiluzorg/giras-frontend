import api from '@/core/api/axios';
import type { PaginatedResponse, PaginationParams } from '@/core/api/pagination';

import type {
  AdminAnalyticsData,
  AdminVoucherRecord,
  B2CSubscriptionPlan,
  OrderRecord,
  OrderStatus,
  TryoutPackage,
  UserSubscriptionRecord,
  VoucherDiscountType,
  VoucherPreview,
} from '../types/billing.types';

export async function listPackages(params?: {
  category?: string;
  search?: string;
  pricing?: 'free' | 'paid';
}): Promise<TryoutPackage[]> {
  const response = await api.get<TryoutPackage[]>('/billing/packages/', { params });
  return response.data;
}

export async function validateVoucher(
  code: string,
  packageId: number,
): Promise<VoucherPreview> {
  const response = await api.post<VoucherPreview>('/billing/vouchers/validate/', {
    code,
    package_id: packageId,
  });
  return response.data;
}

export async function redeemAccessCode(
  code: string,
  packageId?: number,
): Promise<OrderRecord> {
  const response = await api.post<OrderRecord>('/billing/vouchers/redeem/', {
    code,
    ...(packageId ? { package_id: packageId } : {}),
  });
  return response.data;
}

export async function createOrder(
  packageId: number,
  voucherCode?: string,
): Promise<OrderRecord> {
  const response = await api.post<OrderRecord>('/billing/orders/', {
    package_id: packageId,
    voucher_code: voucherCode?.trim() || '',
  });
  return response.data;
}

export async function listOrders(
  params?: PaginationParams & {
    scope?: 'all';
    status?: OrderStatus | '';
  },
): Promise<PaginatedResponse<OrderRecord>> {
  const response = await api.get<PaginatedResponse<OrderRecord>>('/billing/orders/', {
    params: {
      ...(params?.scope ? { scope: params.scope } : {}),
      ...(params?.status ? { status: params.status } : {}),
      ...(params?.search ? { search: params.search } : {}),
      ...(params?.page ? { page: params.page } : {}),
      ...(params?.page_size ? { page_size: params.page_size } : {}),
    },
  });
  return response.data;
}

export async function confirmManualTransfer(
  invoiceNumber: string,
  paymentReference: string,
  customerNote = '',
): Promise<OrderRecord> {
  const response = await api.post<OrderRecord>(
    `/billing/orders/${encodeURIComponent(invoiceNumber)}/confirm-transfer/`,
    {
      payment_reference: paymentReference,
      customer_note: customerNote,
    },
  );
  return response.data;
}

export async function cancelOrder(
  invoiceNumber: string,
  adminNote = '',
): Promise<OrderRecord> {
  const response = await api.post<OrderRecord>(
    `/billing/orders/${encodeURIComponent(invoiceNumber)}/cancel/`,
    { admin_note: adminNote },
  );
  return response.data;
}

export async function approveOrderManually(
  invoiceNumber: string,
  adminNote = '',
): Promise<OrderRecord> {
  const response = await api.post<OrderRecord>(
    `/billing/orders/${encodeURIComponent(invoiceNumber)}/approve/`,
    { admin_note: adminNote },
  );
  return response.data;
}

export async function refundOrder(
  invoiceNumber: string,
  options?: {
    admin_note?: string;
    revoke_access?: boolean;
  },
): Promise<OrderRecord> {
  const response = await api.post<OrderRecord>(
    `/billing/orders/${encodeURIComponent(invoiceNumber)}/refund/`,
    {
      admin_note: options?.admin_note ?? '',
      revoke_access: options?.revoke_access ?? true,
    },
  );
  return response.data;
}

export async function listAdminPackages(
  params?: PaginationParams,
): Promise<PaginatedResponse<TryoutPackage>> {
  const response = await api.get<PaginatedResponse<TryoutPackage>>('/billing/admin/packages/', {
    params: {
      ...(params?.page ? { page: params.page } : {}),
      ...(params?.page_size ? { page_size: params.page_size } : {}),
      ...(params?.search ? { search: params.search } : {}),
    },
  });
  return response.data;
}

export async function createAdminPackage(payload: {
  code: string;
  slug: string;
  title: string;
  subtitle?: string;
  description?: string;
  badge?: string;
  highlights?: string[];
  price_idr: number;
  original_price_idr?: number | null;
  duration_days: number;
  is_active?: boolean;
  is_featured?: boolean;
  exam_ids: number[];
}): Promise<TryoutPackage> {
  const response = await api.post<TryoutPackage>('/billing/admin/packages/', payload);
  return response.data;
}

export async function updateAdminPackage(
  packageId: number,
  payload: Partial<{
    title: string;
    price_idr: number;
    original_price_idr: number | null;
    duration_days: number;
    is_active: boolean;
    is_featured: boolean;
    exam_ids: number[];
  }>,
): Promise<TryoutPackage> {
  const response = await api.patch<TryoutPackage>(
    `/billing/admin/packages/${packageId}/`,
    payload,
  );
  return response.data;
}

export async function listAdminVouchers(
  params?: PaginationParams,
): Promise<PaginatedResponse<AdminVoucherRecord>> {
  const response = await api.get<PaginatedResponse<AdminVoucherRecord>>(
    '/billing/admin/vouchers/',
    {
      params: {
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.page_size ? { page_size: params.page_size } : {}),
        ...(params?.search ? { search: params.search } : {}),
      },
    },
  );
  return response.data;
}

export async function generateAdminVoucherBatch(payload: {
  prefix: string;
  quantity: number;
  discount_type: VoucherDiscountType;
  discount_value: number;
  package_id?: number | null;
  max_uses_per_code: number;
  description?: string;
}): Promise<{ created_count: number; vouchers: AdminVoucherRecord[] }> {
  const response = await api.post<{ created_count: number; vouchers: AdminVoucherRecord[] }>(
    '/billing/admin/vouchers/batch/',
    payload,
  );
  return response.data;
}

export async function getAdminAnalytics(): Promise<AdminAnalyticsData> {
  const response = await api.get<AdminAnalyticsData>('/billing/admin/analytics/');
  return response.data;
}

export async function listB2CPlans(): Promise<B2CSubscriptionPlan[]> {
  const response = await api.get<B2CSubscriptionPlan[]>('/billing/b2c-plans/');
  return response.data;
}

export async function listMySubscriptions(
  params?: PaginationParams,
): Promise<PaginatedResponse<UserSubscriptionRecord>> {
  const response = await api.get<PaginatedResponse<UserSubscriptionRecord>>(
    '/billing/my-subscriptions/',
    { params },
  );
  return response.data;
}

export async function checkoutB2CSubscription(planId: number): Promise<UserSubscriptionRecord> {
  const response = await api.post<UserSubscriptionRecord>('/billing/my-subscriptions/', {
    plan_id: planId,
  });
  return response.data;
}

export async function confirmB2CSubscriptionTransfer(
  invoiceNumber: string,
  paymentReference: string,
  customerNote = '',
): Promise<UserSubscriptionRecord> {
  const response = await api.post<UserSubscriptionRecord>(
    `/billing/my-subscriptions/${encodeURIComponent(invoiceNumber)}/confirm-transfer/`,
    { payment_reference: paymentReference, customer_note: customerNote },
  );
  return response.data;
}

export async function cancelB2CSubscription(invoiceNumber: string): Promise<UserSubscriptionRecord> {
  const response = await api.post<UserSubscriptionRecord>(
    `/billing/my-subscriptions/${encodeURIComponent(invoiceNumber)}/cancel/`,
    {},
  );
  return response.data;
}
