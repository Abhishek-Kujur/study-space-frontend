'use client';

import type { Control } from 'react-hook-form';
import { format, parseISO } from 'date-fns';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { BookingHelper } from '@/lib/BookingHelper';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import {
  type PricingPlan,
  type Shift,
  dateKey,
  getBookingOverlap,
} from '../../_components/student-types';
import type { BookingFormValues } from './booking-types';

type OverlapResult = ReturnType<typeof getBookingOverlap>;

interface BookingSummaryCardProps {
  control: Control<BookingFormValues>;
  selectedSeatId: number | null;
  selectedSeatLabel: string;
  durationLabel: string;
  shift: Shift;
  startDate: Date | undefined;
  endDate: Date | undefined;
  selectedPlan: PricingPlan | undefined;
  baseFee: number;
  walletDeduction: number;
  payableTotal: number;
  visibleBookingOverlap: OverlapResult;
  bookingBlocked: boolean;
  loadingSeats: boolean;
  loadingBookings: boolean;
  isSubmitting: boolean;
}

export function BookingSummaryCard({
  control,
  selectedSeatId,
  selectedSeatLabel,
  durationLabel,
  shift,
  startDate,
  endDate,
  selectedPlan,
  baseFee,
  walletDeduction,
  payableTotal,
  visibleBookingOverlap,
  bookingBlocked,
  loadingSeats,
  loadingBookings,
  isSubmitting,
}: BookingSummaryCardProps) {
  return (
    <Card className="shadow-sm lg:sticky lg:top-20 lg:col-span-4">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">
          Booking Summary
        </CardTitle>
        <CardDescription>
          Review your reservation receipt before confirming
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <FormField
          control={control}
          name="seatId"
          rules={{ required: 'Please select an available cubicle.' }}
          render={() => (
            <FormItem>
              <FormControl>
                <div className="flex items-center justify-between border-b py-1.5 text-xs">
                  <span className="text-muted-foreground">
                    Selected Cubicle
                  </span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    {selectedSeatLabel}
                  </span>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex items-center justify-between border-b py-1.5 text-xs">
          <span className="text-muted-foreground">Duration</span>
          <span className="font-medium">{durationLabel}</span>
        </div>
        <div className="flex items-center justify-between border-b py-1.5 text-xs">
          <span className="text-muted-foreground">Time Shift</span>
          <span className="font-medium">
            {BookingHelper.getShiftLabel(shift)}
          </span>
        </div>
        <div className="flex items-center justify-between border-b py-1.5 text-xs">
          <span className="text-muted-foreground">Dates</span>
          <span className="font-medium">
            {startDate ? format(startDate, 'MMM d') : '-'} –{' '}
            {endDate ? format(endDate, 'MMM d, yyyy') : '-'}
          </span>
        </div>
        <div className="flex items-center justify-between border-b py-1.5 text-xs">
          <span className="text-muted-foreground">Base Fee</span>
          <span className="font-medium">
            {selectedPlan ? BookingHelper.formatINR(baseFee) : '—'}
          </span>
        </div>
        <div className="flex items-center justify-between border-b py-1.5 text-xs">
          <span className="text-muted-foreground">Wallet Deduction</span>
          <span
            className={
              walletDeduction > 0
                ? 'font-medium text-emerald-600 dark:text-emerald-400'
                : 'text-muted-foreground'
            }
          >
            {walletDeduction > 0
              ? `−${BookingHelper.formatINR(walletDeduction)}`
              : '₹0'}
          </span>
        </div>
        <div className="flex items-center justify-between pt-1 text-sm font-bold">
          <span>Payable Total</span>
          <span className="text-base text-indigo-600 dark:text-indigo-400">
            {selectedPlan ? BookingHelper.formatINR(payableTotal) : '—'}
          </span>
        </div>
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-3">
        {visibleBookingOverlap && (
          <div
            role={bookingBlocked ? 'alert' : 'status'}
            className={
              bookingBlocked
                ? 'rounded-lg border border-destructive/35 bg-destructive/10 p-3 text-sm text-destructive'
                : 'rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-100'
            }
          >
            <p className="font-semibold">
              {bookingBlocked ? 'Booking conflict' : 'Daily Full Day overlap'} ·{' '}
              {format(parseISO(visibleBookingOverlap.date), 'MMM d, yyyy')}
            </p>
            <p className="mt-1">{visibleBookingOverlap.message}</p>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              {visibleBookingOverlap.passes.map((pass) => (
                <li key={pass.id}>
                  Cubicle {pass.seat_identifier} ·{' '}
                  {BookingHelper.getShiftLabel(pass.shift)} ·{' '}
                  {format(parseISO(dateKey(pass.start_date)), 'MMM d, yyyy')} –{' '}
                  {format(parseISO(dateKey(pass.end_date)), 'MMM d, yyyy')}
                </li>
              ))}
            </ul>
          </div>
        )}
        <Button
          type="submit"
          disabled={
            !selectedSeatId ||
            !selectedPlan ||
            loadingSeats ||
            loadingBookings ||
            bookingBlocked ||
            isSubmitting
          }
          className="h-11 w-full bg-indigo-600 font-semibold text-white hover:bg-indigo-700"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Securing Cubicle…
            </>
          ) : (
            <>
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Confirm &amp; Reserve Seat
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
