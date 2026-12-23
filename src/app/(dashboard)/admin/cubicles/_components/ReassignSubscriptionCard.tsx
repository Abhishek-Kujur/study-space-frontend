'use client';

import type { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  type Booking,
  type Seat,
  dateLabel,
} from '../../_components/admin-types';

interface ReassignSubscriptionCardProps {
  form: UseFormReturn<{ booking_id: string; new_seat_id: string }>;
  activeBookings: Booking[];
  operationalSeats: Seat[];
  onSubmit: (event?: React.BaseSyntheticEvent) => Promise<void>;
}

export function ReassignSubscriptionCard({
  form,
  activeBookings,
  operationalSeats,
  onSubmit,
}: ReassignSubscriptionCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Reassign a subscription</CardTitle>
        <CardDescription>
          Only future allocations are moved. The destination must be operational
          and conflict-free.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={onSubmit}
            className="grid gap-4 md:grid-cols-[2fr_1fr_auto]"
          >
            <FormField
              control={form.control}
              name="booking_id"
              rules={{ required: 'Select an active subscription' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Active subscription</FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    >
                      <option value="">Select student / seat / plan</option>
                      {activeBookings.map((b) => (
                        <option key={b.id} value={b.id}>
                          #{b.id} · {b.user_name} · {b.seat_identifier} ·{' '}
                          {b.plan_name} ({dateLabel(b.end_date)} end)
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="new_seat_id"
              rules={{ required: 'Select an operational destination' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Destination cubicle</FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    >
                      <option value="">Choose seat</option>
                      {operationalSeats.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.seat_identifier}
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              className="min-h-10 w-full self-end md:w-auto"
              disabled={form.formState.isSubmitting}
            >
              Reassign
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
