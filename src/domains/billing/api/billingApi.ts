import api from '@/core/api/axios';

import type {
  OrderRecord,
  OrderStatus,
  TryoutPackage,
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
