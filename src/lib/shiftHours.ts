export interface PublicPricingPlan {
  id: number;
  name: string;
  duration_type: 'daily' | 'weekly' | 'monthly';
  shift_type: 'full' | 'first_half' | 'second_half';
  price: number | string;
  start_time: string | null;
  end_time: string | null;
}

export const DEFAULT_SHIFT_HOURS = {
  full: '08:00 AM – 08:00 PM',
  first_half: '08:00 AM – 02:00 PM',
  second_half: '02:00 PM – 08:00 PM',
} as const;

/**
 * Formats either `HH:mm:ss` / `HH:mm` 24-hour DB strings or already-formatted
 * `08:00 AM` strings into consistent `hh:mm AM/PM` display text.
 */
export function formatShiftTime(value?: string | null): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(trimmed);
  if (!match) return trimmed;
  const rawHour = Number(match[1]);
  const minute = match[2];
  if (!Number.isFinite(rawHour) || rawHour < 0 || rawHour > 23) return trimmed;
  const period = rawHour >= 12 ? 'PM' : 'AM';
  const hour12 = rawHour % 12 === 0 ? 12 : rawHour % 12;
  return `${String(hour12).padStart(2, '0')}:${minute} ${period}`;
}

export function formatShiftRange(
  start?: string | null,
  end?: string | null,
  fallback = 'Hours unavailable',
): string {
  const s = formatShiftTime(start);
  const e = formatShiftTime(end);
  if (!s || !e) return fallback;
  return `${s} – ${e}`;
}

export function formatINR(value: number | string): string {
  return `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export function summarizePricingPlans(plans: PublicPricingPlan[]) {
  const findPlan = (
    duration: PublicPricingPlan['duration_type'],
    shift: PublicPricingPlan['shift_type'],
  ) => plans.find((p) => p.duration_type === duration && p.shift_type === shift);

  const dailyFull = findPlan('daily', 'full');
  const weeklyFull = findPlan('weekly', 'full');
  const weeklyFirst = findPlan('weekly', 'first_half');
  const weeklySecond = findPlan('weekly', 'second_half');
  const monthlyFull = findPlan('monthly', 'full');
  const monthlyFirst = findPlan('monthly', 'first_half');
  const monthlySecond = findPlan('monthly', 'second_half');

  const fullPlan = dailyFull ?? weeklyFull ?? monthlyFull;
  const firstHalfPlan = weeklyFirst ?? monthlyFirst;
  const secondHalfPlan = weeklySecond ?? monthlySecond;

  const fullDayHours = formatShiftRange(
    fullPlan?.start_time,
    fullPlan?.end_time,
    DEFAULT_SHIFT_HOURS.full,
  );
  const firstHalfHours = formatShiftRange(
    firstHalfPlan?.start_time,
    firstHalfPlan?.end_time,
    DEFAULT_SHIFT_HOURS.first_half,
  );
  const secondHalfHours = formatShiftRange(
    secondHalfPlan?.start_time,
    secondHalfPlan?.end_time,
    DEFAULT_SHIFT_HOURS.second_half,
  );

  const weeklyFirstHours = formatShiftRange(
    weeklyFirst?.start_time,
    weeklyFirst?.end_time,
    firstHalfHours,
  );
  const weeklySecondHours = formatShiftRange(
    weeklySecond?.start_time,
    weeklySecond?.end_time,
    secondHalfHours,
  );
  const weeklyFullHours = formatShiftRange(
    weeklyFull?.start_time,
    weeklyFull?.end_time,
    fullDayHours,
  );

  const monthlyFirstHours = formatShiftRange(
    monthlyFirst?.start_time,
    monthlyFirst?.end_time,
    firstHalfHours,
  );
  const monthlySecondHours = formatShiftRange(
    monthlySecond?.start_time,
    monthlySecond?.end_time,
    secondHalfHours,
  );
  const monthlyFullHours = formatShiftRange(
    monthlyFull?.start_time,
    monthlyFull?.end_time,
    fullDayHours,
  );

  const dailyPrice = dailyFull ? Number(dailyFull.price) : 180;
  const weeklyHalfPrice = weeklyFirst
    ? Number(weeklyFirst.price)
    : weeklySecond
      ? Number(weeklySecond.price)
      : 550;
  const weeklyFullPrice = weeklyFull ? Number(weeklyFull.price) : 1050;
  const monthlyHalfPrice = monthlyFirst
    ? Number(monthlyFirst.price)
    : monthlySecond
      ? Number(monthlySecond.price)
      : 1800;
  const monthlyFullPrice = monthlyFull ? Number(monthlyFull.price) : 3500;

  return {
    fullDayHours,
    firstHalfHours,
    secondHalfHours,
    weeklyFirstHours,
    weeklySecondHours,
    weeklyFullHours,
    monthlyFirstHours,
    monthlySecondHours,
    monthlyFullHours,
    dailyPrice,
    weeklyHalfPrice,
    weeklyFullPrice,
    monthlyHalfPrice,
    monthlyFullPrice,
  };
}
