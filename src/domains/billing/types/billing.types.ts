export type AssessmentStatus =
  | 'OFFICIAL_REGULATION'
  | 'PREPARATION_SIMULATION'
  | 'INSTITUTIONAL_INTERNAL'
  | 'ORGANIZATION_CUSTOM';

export interface PackageExamSummary {
  id: number;
  title: string;
  duration: number;
  category_name: string;
  is_free: boolean;
  assessment_status?: AssessmentStatus;
  assessment_status_label?: string;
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
  market_category_code?: string;
  market_category_name?: string;
  education_level_code?: string;
  education_level_name?: string;
  exam_type_code?: string;
  exam_type_name?: string;
  badge: string;
  highlights: string[];
  price_idr: number;
  original_price_idr: number | null;
  duration_days: number;
  is_active?: boolean;
  is_free: boolean;
  is_featured: boolean;
  assessment_status?: AssessmentStatus;
  assessment_status_label?: string;
  disclaimer_text?: string;
  effective_disclaimer?: string;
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

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'EXPIRED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'FAILED';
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

export interface AdminVoucherRecord {
  id: number;
  code: string;
  description: string;
  discount_type: VoucherDiscountType;
  discount_value: number;
  package: number | null;
  package_title: string;
  max_uses: number;
  used_count: number;
  valid_from: string | null;
  valid_until: string | null;
  is_active: boolean;
  created_at: string;
}

export interface AdminAnalyticsData {
  users: {
    total_users: number;
    participants_count: number;
    verified_emails_count: number;
    by_target_assessment: { target: string; count: number }[];
    top_provinces: { province: string; count: number }[];
  };
  revenue: {
    total_revenue_idr: number;
    paid_orders_count: number;
    pending_orders_count: number;
    free_activations_count: number;
  };
  assessments: {
    active_exams_count: number;
    total_attempts: number;
    completed_attempts: number;
    avg_percentage: number;
    pass_rate_percentage: number | null;
    flagged_attempts_count: number;
    top_exams: {
      exam_id: number;
      title: string;
      attempt_count: number;
      avg_percentage: number | null;
    }[];
  };
}

export interface B2CSubscriptionPlan {
  id: number;
  code: string;
  slug: string;
  name: string;
  description: string;
  billing_cycle: 'MONTHLY' | 'QUARTERLY' | 'SEMESTER' | 'ANNUAL';
  billing_cycle_label: string;
  duration_days: number;
  price_idr: number;
  original_price_idr: number | null;
  highlights: string[];
  includes_all_public_packages: boolean;
  included_package_ids: number[];
  included_category_ids: number[];
  is_active: boolean;
  is_featured: boolean;
  display_order: number;
}

export interface UserSubscriptionRecord {
  id: number;
  invoice_number: string;
  user: number;
  username: string;
  plan: number;
  plan_code: string;
  plan_name: string;
  billing_cycle: string;
  status: 'PENDING_PAYMENT' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  status_label: string;
  is_currently_active: boolean;
  total_idr: number;
  payment_provider: string;
  payment_reference: string;
  customer_note: string;
  admin_note: string;
  starts_at: string | null;
  ends_at: string | null;
  paid_at: string | null;
  created_at: string;
}
