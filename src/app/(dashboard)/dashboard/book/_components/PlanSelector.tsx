'use client';

import type { Control } from 'react-hook-form';
import { format } from 'date-fns';
import { Layers, WalletCards } from 'lucide-react';
import { BookingHelper } from '@/lib/BookingHelper';
import { formatShiftRange } from '@/lib/shiftHours';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { DatePicker, ReadOnlyDate } from '@/components/ui/date-picker';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  DURATIONS,
  type Duration,
  type PricingPlan,
  SHIFTS,
  type Shift,
  optionClass,
} from '../../_components/student-types';
import type { BookingFormValues } from './booking-types';

interface PlanSelectorProps {
  control: Control<BookingFormValues>;
  pricingPlans: PricingPlan[];
  durationPlans: PricingPlan[];
  selectedDuration: Duration;
  selectedShift: Shift;
  selectedPlan: PricingPlan | undefined;
  baseFee: number;
  creditBalance: number;
  todayStr: string;
  endDate: Date | undefined;
  activeDays: number;
  closedDateKeys: Set<string>;
  closedDates: Date[];
  startsOnClosure: boolean;
  availabilityError?: string;
  closedDaysSkipped: number;
  onChangeDuration: (duration: Duration) => void;
  onChangeShift: (shift: Shift) => void;
  onStartDateChange: () => void;
}

export function PlanSelector({
  control,
  pricingPlans,
  durationPlans,
  selectedDuration,
  selectedShift,
  selectedPlan,
  baseFee,
  creditBalance,
  todayStr,
  endDate,
  activeDays,
  closedDateKeys,
  closedDates,
  startsOnClosure,
  availabilityError,
  closedDaysSkipped,
  onChangeDuration,
  onChangeShift,
  onStartDateChange,
}: PlanSelectorProps) {
  return (
    <Card className="shadow-sm lg:col-span-12">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Layers className="h-5 w-5 text-indigo-600" />
          <span>1. Choose Plan &amp; Timing</span>
        </CardTitle>
        <CardDescription>
          Pick your duration tier, daily time shift, and reservation dates
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Duration */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Duration
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {DURATIONS.map(({ value, label }) => {
                const tierPlans = pricingPlans.filter(
                  (plan) => plan.duration_type === value,
                );
                const offeredPlans =
                  value === 'daily'
                    ? tierPlans.filter((plan) => plan.shift_type === 'full')
                    : tierPlans;
                const startingPrice = offeredPlans.length
                  ? Math.min(...offeredPlans.map((plan) => Number(plan.price)))
                  : 0;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={selectedDuration === value}
                    disabled={!offeredPlans.length}
                    onClick={() => onChangeDuration(value)}
                    className={optionClass(selectedDuration === value)}
                  >
                    <span className="font-medium">{label}</span>
                    <span className="text-[11px]">
                      {offeredPlans.length
                        ? value === 'daily'
                          ? BookingHelper.formatINR(startingPrice)
                          : `From ${BookingHelper.formatINR(startingPrice)}`
                        : 'Unavailable'}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Time Shift */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Daily Time Shift
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {SHIFTS.map(({ value, label }) => {
                const allowed =
                  selectedDuration !== 'daily' || value === 'full';
                const plan = allowed
                  ? durationPlans.find((item) => item.shift_type === value)
                  : undefined;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={selectedShift === value}
                    disabled={!plan}
                    onClick={() => {
                      if (value !== selectedShift) onChangeShift(value);
                    }}
                    className={optionClass(selectedShift === value)}
                  >
                    <span className="font-medium">{label}</span>
                    {plan ? (
                      <>
                        <span className="text-[10px] leading-tight">
                          {formatShiftRange(plan.start_time, plan.end_time)}
                        </span>
                        <span>{BookingHelper.formatINR(plan.price)}</span>
                      </>
                    ) : (
                      <span>Unavailable</span>
                    )}
                  </button>
                );
              })}
            </div>
            {selectedDuration === 'daily' && (
              <p className="text-xs text-muted-foreground">
                Daily passes are Full Day only
              </p>
            )}
          </fieldset>

          {/* Reservation Dates */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Reservation Dates
            </span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField
                control={control}
                name="startDate"
                rules={{ required: 'Please select a start date.' }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs leading-4">
                      Start Date
                    </FormLabel>
                    <FormControl>
                      <DatePicker
                        date={field.value}
                        setDate={(nextDate) => {
                          onStartDateChange();
                          field.onChange(nextDate);
                        }}
                        minDate={
                          todayStr
                            ? new Date(`${todayStr}T00:00:00`)
                            : undefined
                        }
                        disabled={(date) =>
                          closedDateKeys.has(format(date, 'yyyy-MM-dd'))
                        }
                        modifiers={{ closed: closedDates }}
                        modifiersClassNames={{
                          closed:
                            'bg-destructive/15 text-destructive font-semibold line-through opacity-100 hover:bg-destructive/20',
                        }}
                        footer={
                          <span className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                            <span
                              aria-hidden="true"
                              className="size-2 rounded-full bg-destructive"
                            />
                            Red = Library Closed
                          </span>
                        }
                        label="Start date"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="space-y-2">
                <p
                  id="booking-end-date-label"
                  className="text-xs font-medium leading-4"
                >
                  End Date
                </p>
                <ReadOnlyDate
                  date={endDate}
                  labelledBy="booking-end-date-label"
                />
              </div>
            </div>
            {startsOnClosure ? (
              <p role="alert" className="text-xs text-destructive">
                The library is closed on this date. Choose another start date.
              </p>
            ) : availabilityError ? (
              <p role="alert" className="text-xs text-destructive">
                {availabilityError}
              </p>
            ) : (
              endDate &&
              closedDaysSkipped > 0 && (
                <p className="text-xs text-muted-foreground">
                  Extended by {closedDaysSkipped}{' '}
                  {closedDaysSkipped === 1 ? 'day' : 'days'} for closures (
                  {activeDays} active {activeDays === 1 ? 'day' : 'days'}).
                </p>
              )
            )}
          </div>
        </div>

        {/* Summary Footer Bar */}
        <div className="flex flex-col gap-3 border-t border-border/60 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {creditBalance > 0 ? (
              <FormField
                control={control}
                name="useWalletCredit"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center gap-2.5 space-y-0">
                    <FormControl>
                      <input
                        type="checkbox"
                        checked={field.value}
                        onChange={(event) =>
                          field.onChange(event.target.checked)
                        }
                        className="size-4 accent-primary"
                      />
                    </FormControl>
                    <FormLabel className="cursor-pointer text-sm font-medium">
                      Use Wallet Credit{' '}
                      <span className="font-normal text-muted-foreground">
                        (Available: {BookingHelper.formatINR(creditBalance)})
                      </span>
                    </FormLabel>
                  </FormItem>
                )}
              />
            ) : (
              <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                <WalletCards className="h-4 w-4 shrink-0" />
                <span>
                  Wallet Credit Available: {BookingHelper.formatINR(0)}
                </span>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {selectedPlan && (
              <Badge variant="secondary" className="text-xs font-medium">
                {selectedPlan.name}
              </Badge>
            )}
            <div className="flex items-baseline gap-2 text-sm">
              <span className="text-muted-foreground">
                Total Subscription Fee:
              </span>
              <span className="text-base font-bold text-indigo-600 dark:text-indigo-400">
                {selectedPlan ? BookingHelper.formatINR(baseFee) : '—'}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
