import { api } from './api';
import type {
  BookingSummaryDto,
  PaginationDto,
  PaymentMethod,
  PricingPlanDto,
  RazorpayOrderDto,
  Shift,
} from '@/types/api';

/**
 * A2: Centralized, typed API helper modules over the shared ApiClient.
 */
export const pricingApi = {
  list: () => api.get<{ plans: PricingPlanDto[] }>('/pricing-plans'),
};

export const bookingsApi = {
  listMy: () =>
    api.get<{ count: number; bookings: BookingSummaryDto[] }>('/bookings/my'),
  listAll: (params: { page?: number; limit?: number; search?: string; shift?: Shift } = {}) => {
    const qs = new URLSearchParams();
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    if (params.search) qs.set('search', params.search);
    if (params.shift) qs.set('shift', params.shift);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return api.get<{
      count: number;
      bookings: BookingSummaryDto[];
      pagination: PaginationDto;
    }>(`/bookings${suffix}`);
  },
  create: (payload: {
    seat_id: number;
    pricing_plan_id: number;
    start_date: string;
    shift: Shift;
    use_wallet_credit?: boolean;
    payment_method?: PaymentMethod;
  }) => api.post<{ message: string; subscription: BookingSummaryDto }>('/bookings', payload),
};

export const paymentsApi = {
  createRazorpayOrder: (subscription_id: number) =>
    api.post<RazorpayOrderDto>('/payments/razorpay/order', { subscription_id }),
  verifyRazorpay: (payload: {
    subscription_id: number;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => api.post<{ message: string }>('/payments/razorpay/verify', payload),
  confirmDesk: (subscriptionId: number) =>
    api.post<{ message: string }>(`/payments/${subscriptionId}/confirm-desk`),
};

export const meApi = {
  exportData: () => api.get<Record<string, unknown>>('/me/export'),
  eraseAccount: () => api.delete<{ message: string }>('/me'),
};
