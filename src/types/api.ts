export type Shift = 'full' | 'first_half' | 'second_half';
export type DurationType = 'daily' | 'weekly' | 'monthly';
export type PaymentMethod = 'razorpay' | 'pay_at_desk' | 'wallet';
export type PaymentStatus = 'pending' | 'completed';

export interface PricingPlanDto {
  id: number;
  name: string;
  duration_type: DurationType;
  shift_type: Shift;
  price: number | string;
  start_time: string | null;
  end_time: string | null;
  is_active: boolean | number;
}

export interface PaginationDto {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface BookingSummaryDto {
  id: number;
  seat_id: number;
  seat_identifier: string;
  pricing_plan_id: number;
  plan_name: string;
  duration_type?: DurationType;
  shift: Shift;
  start_date: string;
  end_date: string;
  payment_status: PaymentStatus;
  payment_method?: PaymentMethod;
  amount_paid: number | string;
  wallet_discount?: number | string;
  hold_minutes?: number;
}

export interface RazorpayOrderDto {
  order_id: string;
  amount: number;
  currency: string;
  key_id: string;
}
