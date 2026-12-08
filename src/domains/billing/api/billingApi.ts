import api from '@/core/api/axios';

import type {
  AdminAnalyticsData,
  AdminVoucherRecord,
  OrderRecord,
  OrderStatus,
  TryoutPackage,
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

export async function listOrders(params?: {
  scope?: 'all';
  status?: OrderStatus | '';
}): Promise<OrderRecord[]> {
  const response = await api.get<OrderRecord[]>('/billing/orders/', {
    params: {
      ...(params?.scope ? { scope: params.scope } : {}),
      ...(params?.status ? { status: params.status } : {}),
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

export async function listAdminPackages(): Promise<TryoutPackage[]> {
  const response = await api.get<TryoutPackage[]>('/billing/admin/packages/');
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

export async function listAdminVouchers(): Promise<AdminVoucherRecord[]> {
  const response = await api.get<AdminVoucherRecord[]>('/billing/admin/vouchers/');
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
