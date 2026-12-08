export interface PackageExamSummary {
  id: number;
  title: string;
  duration: number;
  category_name: string;
  is_free: boolean;
}

export interface TryoutPackage {
  id: number;
  code: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category_code: string;
  category_name: string;
  badge: string;
  highlights: string[];
  price_idr: number;
  original_price_idr: number | null;
  duration_days: number;
  is_free: boolean;
  is_featured: boolean;
  exam_count: number;
  is_owned: boolean;
  exams: PackageExamSummary[];
}

export type VoucherDiscountType = 'PERCENT' | 'FIXED_IDR' | 'FREE_ACCESS';

export interface VoucherPreview {
  code: string;
  description: string;
  discount_type: VoucherDiscountType;
  discount_value: number;
  subtotal_idr: number;
  discount_idr: number;
  total_idr: number;
}

export type OrderStatus = 'PENDING_PAYMENT' | 'PAID' | 'EXPIRED' | 'CANCELLED' | 'FAILED';
export type PaymentProviderType = 'MANUAL' | 'MIDTRANS' | 'FREE';

export interface ManualTransferInstructions {
  mode?: string;
  bank_name?: string;
  account_number?: string;
  account_name?: string;
  amount_idr?: number;
  qris_image_url?: string;
  whatsapp_number?: string;
  whatsapp_url?: string;
  steps?: string[];
  message?: string;
  redirect_url?: string;
}

export interface OrderRecord {
  id: number;
  invoice_number: string;
  username: string;
  user_email: string;
  package: number;
  package_code: string;
  package_slug: string;
  package_title: string;
  package_exam_ids: number[];
  voucher_code: string;
  status: OrderStatus;
  subtotal_idr: number;
  discount_idr: number;
  total_idr: number;
  payment_provider: PaymentProviderType;
  payment_reference: string;
  payment_url: string;
  payment_instructions: ManualTransferInstructions;
  customer_note: string;
  admin_note: string;
  paid_at: string | null;
  expires_at: string | null;
  approved_by_username: string;
  created_at: string;
  updated_at: string;
}

export function formatRupiah(amount: number): string {
  if (amount <= 0) return 'GRATIS';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}
