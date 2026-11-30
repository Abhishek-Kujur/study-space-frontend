import { AxiosError } from 'axios';

export type Role = 'admin' | 'manager' | 'student';

export type Person = {
  id: number;
  name: string;
  email: string;
  role: Role;
  status: string;
  credit_balance?: number;
  created_at?: string;
};

export type SeatAllocation = {
  id: number;
  user_id: number;
  user_name: string;
  user_email: string;
  shift: 'full' | 'first_half' | 'second_half';
  start_date: string;
  end_date: string;
};

export type Seat = {
  id: number;
  seat_identifier: string;
  is_operational: boolean;
  allocations: SeatAllocation[];
};

export type Closure = {
  id: number;
  closure_date: string;
  reason: string;
};

export type Booking = {
  id: number;
  user_name: string;
  user_email: string;
  seat_id: number;
  seat_identifier: string;
  plan_name: string;
  start_date: string;
  end_date: string;
  payment_status: string;
};

export type Notice = {
  id: number;
  title: string;
  content: string;
  target_user_id: number | null;
  target_user_name?: string;
  created_at: string;
};

export type Plan = {
  id: number;
  name: string;
  price: number;
  start_time: string;
  end_time: string;
  duration_type: string;
  shift_type: string;
};

export type Maintenance = {
  id: number;
  seat_identifier: string;
  user_name: string;
  user_email?: string;
  issue_description: string;
  status: string;
  created_at: string;
};

export type Payout = {
  id: number;
  user_id: number;
  user_name?: string;
  user_email?: string;
  amount: number;
  status: string;
  created_at: string;
  description?: string;
};

export type BookingHistory = {
  id: number;
  start_date: string;
  end_date: string;
  shift: string;
  payment_status: string;
  amount_paid: number;
  created_at: string;
  seat_identifier: string;
  plan_name: string;
};

export type SeatAvailabilityFilter =
  | 'all'
  | 'available'
  | 'unbooked'
  | 'booked'
  | 'offline';
export type SeatShiftFilter = 'any' | 'first_half' | 'second_half' | 'full';
export type SeatStatusKey = 'offline' | 'unbooked' | 'half_open' | 'full';

export const errorMessage = (error: unknown) =>
  (error as AxiosError<{ message?: string; error?: string }>).response?.data
    ?.message ||
  (error as AxiosError<{ error?: string }>).response?.data?.error ||
  'The request failed. Please try again.';

export const dateLabel = (value?: string) =>
  value ? new Date(value).toLocaleDateString() : '—';

export const money = (value?: number | string) =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`;

export const localDateInput = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export const shiftLabel = (shift: SeatAllocation['shift']) =>
  ({
    full: 'Full Day',
    first_half: '1st Half',
    second_half: '2nd Half',
  })[shift];

export const shortDate = (value?: string) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
};

export const getCubicleNumber = (identifier: string) => {
  const parsed = Number.parseInt(identifier.replace(/^\D+/, ''), 10);
  return Number.isFinite(parsed) ? parsed : 0;
};

export function getSeatScheduleStatus(seat: Seat): SeatStatusKey {
  if (!seat.is_operational) return 'offline';
  if (seat.allocations.length === 0) return 'unbooked';
  const hasFull = seat.allocations.some((a) => a.shift === 'full');
  const hasFirst = seat.allocations.some((a) => a.shift === 'first_half');
  const hasSecond = seat.allocations.some((a) => a.shift === 'second_half');
  if (hasFull || (hasFirst && hasSecond)) return 'full';
  return 'half_open';
}

export function matchesSeatAvailability(
  seat: Seat,
  filter: SeatAvailabilityFilter,
): boolean {
  if (filter === 'all') return true;
  const status = getSeatScheduleStatus(seat);
  if (filter === 'available') return seat.is_operational && status !== 'full';
  if (filter === 'unbooked')
    return seat.is_operational && seat.allocations.length === 0;
  if (filter === 'booked')
    return seat.is_operational && seat.allocations.length > 0;
  return !seat.is_operational;
}

export function matchesSeatOpenShift(
  seat: Seat,
  filter: SeatShiftFilter,
): boolean {
  if (filter === 'any') return true;
  if (!seat.is_operational) return false;
  const hasFull = seat.allocations.some((a) => a.shift === 'full');
  const hasFirst = seat.allocations.some((a) => a.shift === 'first_half');
  const hasSecond = seat.allocations.some((a) => a.shift === 'second_half');
  if (filter === 'first_half') return !hasFull && !hasFirst;
  if (filter === 'second_half') return !hasFull && !hasSecond;
  return seat.allocations.length === 0;
}
