import { api } from './api';
import type {
  AttendanceLogDto,
  BookingSummaryDto,
  LibraryDto,
  PaginationDto,
  PaymentMethod,
  PaymentStatus,
  PricingPlanDto,
  RazorpayOrderDto,
  ReportsSummaryDto,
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
  listAll: (
    params: {
      page?: number;
      limit?: number;
      search?: string;
      shift?: Shift;
      payment_status?: PaymentStatus;
    } = {},
  ) => {
    const qs = new URLSearchParams();
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    if (params.search) qs.set('search', params.search);
    if (params.shift) qs.set('shift', params.shift);
    if (params.payment_status) qs.set('payment_status', params.payment_status);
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
  }) =>
    api.post<{ message: string; subscription: BookingSummaryDto }>(
      '/bookings',
      payload,
    ),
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

export const attendanceApi = {
  checkIn: (userId?: number) =>
    api.post<{ message: string; attendance_id: number; method: string }>(
      '/attendance/check-in',
      userId ? { user_id: userId } : {},
    ),
  checkOut: (userId?: number) =>
    api.post<{ message: string }>(
      '/attendance/check-out',
      userId ? { user_id: userId } : {},
    ),
  listMy: (page = 1, limit = 30) =>
    api.get<{ attendance: AttendanceLogDto[]; page: number; limit: number }>(
      `/attendance/my?page=${page}&limit=${limit}`,
    ),
  listAll: (date?: string) => {
    const suffix = date ? `?date=${encodeURIComponent(date)}` : '';
    return api.get<{ date: string; attendance: AttendanceLogDto[] }>(
      `/attendance${suffix}`,
    );
  },
};

export const reportsApi = {
  getSummary: (startDate: string, endDate: string) =>
    api.get<ReportsSummaryDto>(
      `/reports/summary?start_date=${encodeURIComponent(startDate)}&end_date=${encodeURIComponent(endDate)}&format=json`,
    ),
  downloadCsv: (startDate: string, endDate: string) =>
    api.get<string>(
      `/reports/summary?start_date=${encodeURIComponent(startDate)}&end_date=${encodeURIComponent(endDate)}&format=csv`,
      { responseType: 'text' },
    ),
};

export const librariesApi = {
  list: () => api.get<{ libraries: LibraryDto[] }>('/libraries'),
  create: (payload: { name: string; slug: string; city?: string }) =>
    api.post<{ message: string; library: LibraryDto }>('/libraries', payload),
};
