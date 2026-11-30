import { addDays, format } from 'date-fns';
import type { PublicPricingPlan } from '@/lib/shiftHours';

export interface Seat {
  id: number;
  seat_identifier: string;
  is_operational: boolean;
}

export type Duration = 'daily' | 'weekly' | 'monthly';
export type Shift = 'full' | 'first_half' | 'second_half';

export const DURATIONS = [
  { value: 'daily', label: 'Daily', days: 1 },
  { value: 'weekly', label: 'Weekly', days: 7 },
  { value: 'monthly', label: 'Monthly', days: 30 },
] as const;

export const SHIFTS = [
  { value: 'first_half', label: '1st Half' },
  { value: 'second_half', label: '2nd Half' },
  { value: 'full', label: 'Full Day' },
] as const;

export const optionClass = (selected: boolean) =>
  'flex min-h-10 min-w-0 flex-col items-center justify-center gap-1 rounded-lg border p-2.5 text-center text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 ' +
  (selected
    ? 'border-primary bg-primary/10 font-semibold text-foreground'
    : 'bg-background text-muted-foreground hover:border-primary/50');

export const noSeats: Seat[] = [];

export type PricingPlan = PublicPricingPlan & {
  is_active: boolean;
};

export interface SeatAvailability {
  seats: Seat[];
  query: {
    end_date: string;
    closed_days_skipped: number;
    allocation_dates: string[];
  };
}

export interface Subscription {
  id: number;
  allocation_dates: string[];
  start_date: string;
  end_date: string;
  shift: Shift;
  payment_status: 'pending' | 'completed';
  created_at: string;
  seat_id: number;
  seat_identifier: string;
  pricing_plan_id: number;
  plan_name: string;
  duration_type: string;
  shift_type: string;
  price: string | number;
  amount_paid?: string | number;
}

export interface WalletTransaction {
  id: number;
  amount: number | string;
  type: 'closure_credit' | 'booking_deduction' | 'refund_payout';
  status: string;
  description?: string;
  created_at?: string;
}

export interface Notice {
  id: number;
  title: string;
  content: string;
  target_user_id: number | null;
  created_at: string;
}

export interface LibraryClosure {
  id: number;
  closure_date: string;
  reason: string;
}

export type BookingOverlap = {
  kind: 'blocked' | 'warning';
  message: string;
  date: string;
  passes: Subscription[];
};

export const formatINR = (amount: number | string) =>
  `₹${Number(amount).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export const localTodayKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

export const dateKey = (value: string) =>
  value.includes('T') ? format(new Date(value), 'yyyy-MM-dd') : value.slice(0, 10);

export const shiftLabel = (value: Shift) =>
  ({
    full: 'Full Day',
    first_half: 'First Half',
    second_half: 'Second Half',
  })[value];

export const getCubicleNumber = (identifier: string) => {
  const parsed = Number.parseInt(identifier.replace(/^\D+/, ''), 10);
  return Number.isFinite(parsed) ? parsed : 0;
};

export function previewBookingSchedule(
  start: Date,
  activeDays: number,
  closedDates: Set<string>,
) {
  if (closedDates.has(format(start, 'yyyy-MM-dd'))) return null;

  let endDate = start;
  const allocationDates: string[] = [];
  let closedDaysSkipped = 0;
  while (allocationDates.length < activeDays) {
    const date = format(endDate, 'yyyy-MM-dd');
    if (closedDates.has(date)) closedDaysSkipped++;
    else allocationDates.push(date);
    if (allocationDates.length < activeDays) endDate = addDays(endDate, 1);
  }
  return { endDate, closedDaysSkipped, allocationDates };
}

export function getBookingOverlap(
  bookings: Subscription[],
  allocationDates: string[],
  duration: Duration,
  shift: Shift,
): BookingOverlap | null {
  const selectedDates = new Set(allocationDates);
  const passesByDate = new Map<string, Subscription[]>();
  for (const booking of bookings) {
    if (booking.payment_status !== 'completed') continue;
    for (const date of booking.allocation_dates) {
      if (!selectedDates.has(date)) continue;
      const passes = passesByDate.get(date) ?? [];
      passes.push(booking);
      passesByDate.set(date, passes);
    }
  }

  const occupiedDays = allocationDates.flatMap((date) => {
    const passes = passesByDate.get(date);
    return passes ? [{ date, passes }] : [];
  });
  const fullDay = occupiedDays.find(
    ({ passes }) =>
      passes.some((pass) => pass.shift === 'full') ||
      (passes.some((pass) => pass.shift === 'first_half') &&
        passes.some((pass) => pass.shift === 'second_half')),
  );
  if (fullDay) {
    return {
      kind: 'blocked',
      message: 'You already have full-day coverage on this date.',
      ...fullDay,
    };
  }
  if (shift !== 'full') {
    const duplicate = occupiedDays.find(({ passes }) =>
      passes.some((pass) => pass.shift === shift),
    );
    return duplicate
      ? {
          kind: 'blocked',
          message:
            'You already have a booking for this shift on overlapping dates. You can only add the complementary half-shift or non-overlapping dates.',
          ...duplicate,
        }
      : null;
  }

  const overlap = occupiedDays[0];
  if (!overlap) return null;
  return duration === 'daily'
    ? {
        kind: 'warning',
        message:
          'A Daily Full Day pass overlaps your already-paid half-day shift and will incur an extra cost. You can continue with this booking.',
        ...overlap,
      }
    : {
        kind: 'blocked',
        message:
          'A Weekly or Monthly Full Day pass cannot overlap an existing active subscription. Book non-overlapping dates or add the complementary half-shift instead.',
        ...overlap,
      };
}
