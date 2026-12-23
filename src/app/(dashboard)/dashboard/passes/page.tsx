'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { format, parseISO } from 'date-fns';
import {
  Armchair,
  ArrowRight,
  CalendarDays,
  Clock,
  CreditCard,
  Loader2,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { paymentsApi } from '@/lib/endpoints';
import { Badge } from '@/components/ui/badge';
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
  DataTable,
  type DataTableColumn,
} from '@/components/ui/data-table';
import { useStudentPortal } from '../_components/StudentPortalContext';
import {
  type Seat,
  type Subscription,
  dateKey,
  formatINR,
  getCubicleNumber,
  localTodayKey,
  shiftLabel,
} from '../_components/student-types';

export default function StudentPassesPage() {
  const {
    bookings,
    loadingBookings,
    currentSubscriptions,
    upcomingBookings,
    pastBookings,
    refreshUserData,
    bumpAvailabilityRevision,
    openMaintenanceModal,
  } = useStudentPortal();

  const [payingId, setPayingId] = useState<number | null>(null);
  const pendingBookings = useMemo(
    () => bookings.filter((b) => b.payment_status === 'pending'),
    [bookings],
  );

  const loadRazorpayScript = (): Promise<boolean> =>
    new Promise((resolve) => {
      if (typeof window === 'undefined') return resolve(false);
      if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
        return resolve(true);
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePayNow = async (subscription: Subscription) => {
    setPayingId(subscription.id);
    try {
      const order = await paymentsApi.createRazorpayOrder(subscription.id);
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error('Could not load Razorpay Checkout. Please try again.');
        return;
      }
      const RazorpayCtor = (
        window as unknown as {
          Razorpay: new (opts: Record<string, unknown>) => { open: () => void };
        }
      ).Razorpay;
      const rzp = new RazorpayCtor({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        order_id: order.order_id,
        name: 'StudySpace Library',
        description: `${subscription.plan_name} · Cubicle ${subscription.seat_identifier}`,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await paymentsApi.verifyRazorpay({
              subscription_id: subscription.id,
              ...response,
            });
            toast.success('Payment verified! Your booking is now confirmed.');
            bumpAvailabilityRevision();
            await refreshUserData();
          } catch (err: unknown) {
            const msg =
              (err as { response?: { data?: { error?: string } } }).response
                ?.data?.error || 'Payment verification failed.';
            toast.error(msg);
          }
        },
      });
      rzp.open();
    } catch (error: unknown) {
      const apiErr = error as {
        response?: { data?: { error?: string; message?: string } };
        message?: string;
      };
      toast.error(
        apiErr.response?.data?.error ||
          apiErr.response?.data?.message ||
          apiErr.message ||
          'Could not initiate payment.',
      );
    } finally {
      setPayingId(null);
    }
  };

  const [seatChangeTarget, setSeatChangeTarget] =
    useState<Subscription | null>(null);
  const [seatChangeOptions, setSeatChangeOptions] = useState<Seat[]>([]);
  const [loadingSeatChangeOptions, setLoadingSeatChangeOptions] =
    useState(false);
  const [changingSeat, setChangingSeat] = useState(false);

  const openSeatChange = async (subscription: Subscription) => {
    setSeatChangeTarget(subscription);
    setSeatChangeOptions([]);
    setLoadingSeatChangeOptions(true);
    try {
      const today = localTodayKey();
      const start =
        dateKey(subscription.start_date) > today
          ? dateKey(subscription.start_date)
          : today;
      const end = dateKey(subscription.end_date);
      if (end < start) {
        throw new Error('This subscription has no remaining dates to change.');
      }
      const result = await api.get<{ seats: Seat[] }>('/seats/availability', {
        params: {
          start_date: start,
          end_date: end,
          shift: subscription.shift,
        },
      });
      setSeatChangeOptions(
        result.seats.filter(
          (seat) => seat.id !== subscription.seat_id && seat.is_operational,
        ),
      );
    } catch (error: unknown) {
      const apiErr = (
        error as {
          response?: { data?: { message?: string; error?: string } };
          message?: string;
        }
      );
      toast.error(
        apiErr.response?.data?.message ||
          apiErr.response?.data?.error ||
          apiErr.message ||
          'Could not load available cubicles.',
      );
    } finally {
      setLoadingSeatChangeOptions(false);
    }
  };

  const changeStudentSeat = async (newSeatId: number) => {
    if (!seatChangeTarget) return;
    setChangingSeat(true);
    try {
      await api.post(`/bookings/${seatChangeTarget.id}/change-seat`, {
        new_seat_id: newSeatId,
      });
      toast.success('Cubicle changed for the remaining subscription dates.');
      setSeatChangeTarget(null);
      bumpAvailabilityRevision();
      await refreshUserData();
    } catch (error: unknown) {
      const apiErr = (
        error as {
          response?: { data?: { message?: string; error?: string } };
        }
      ).response?.data;
      toast.error(apiErr?.message || apiErr?.error || 'Could not change cubicle.');
    } finally {
      setChangingSeat(false);
    }
  };

  const pastBookingColumns = useMemo<DataTableColumn<Subscription>[]>(
    () => [
      {
        key: 'seat_identifier',
        header: 'Cubicle',
        sortable: true,
        sortAccessor: (b) => getCubicleNumber(b.seat_identifier),
        cellClassName: 'font-semibold text-indigo-600 dark:text-indigo-400',
        render: (b) => b.seat_identifier,
      },
      {
        key: 'plan_name',
        header: 'Plan',
        sortable: true,
        sortAccessor: (b) => b.plan_name,
        render: (b) => b.plan_name,
      },
      {
        key: 'shift',
        header: 'Shift',
        sortable: true,
        sortAccessor: (b) => b.shift,
        cellClassName: 'capitalize',
        render: (b) => b.shift.replace('_', ' '),
      },
      {
        key: 'start_date',
        header: 'Dates',
        sortable: true,
        sortAccessor: (b) => b.start_date,
        render: (b) =>
          `${format(parseISO(b.start_date), 'MMM d')} – ${format(parseISO(b.end_date), 'MMM d, yyyy')}`,
      },
      {
        key: 'amount_paid',
        header: 'Paid',
        sortable: true,
        sortAccessor: (b) => Number(b.amount_paid ?? b.price ?? 0),
        render: (b) => formatINR(b.amount_paid ?? b.price),
      },
      {
        key: 'payment_status',
        header: 'Status',
        sortable: true,
        sortAccessor: (b) => b.payment_status,
        render: (b) => (
          <Badge variant="outline" className="text-[10px]">
            {b.payment_status}
          </Badge>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      {/* Pending Bookings Awaiting Payment (S5) */}
      {!loadingBookings && pendingBookings.length > 0 && (
        <section
          className="space-y-3"
          aria-labelledby="pending-payments-title"
        >
          <div>
            <h2
              id="pending-payments-title"
              className="text-lg font-bold text-amber-900 dark:text-amber-200"
            >
              Pending Bookings (Awaiting Payment)
            </h2>
            <p className="text-sm text-muted-foreground">
              Complete payment online via Razorpay or pay cash/UPI at the desk to
              confirm your seat.
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {pendingBookings.map((booking) => (
              <Card
                key={booking.id}
                className="border-amber-300 bg-amber-50/60 dark:border-amber-800 dark:bg-amber-950/30"
              >
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">
                        {booking.plan_name}
                      </CardTitle>
                      <CardDescription>
                        Cubicle {booking.seat_identifier} ·{' '}
                        {shiftLabel(booking.shift)}
                      </CardDescription>
                    </div>
                    <Badge
                      variant="outline"
                      className="border-amber-400 bg-amber-100 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200"
                    >
                      Pending payment
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-1 text-sm">
                  <p>
                    {format(parseISO(booking.start_date), 'MMM d, yyyy')} –{' '}
                    {format(parseISO(booking.end_date), 'MMM d, yyyy')}
                  </p>
                  <p className="font-semibold">
                    Amount due: {formatINR(booking.amount_paid ?? booking.price)}
                  </p>
                </CardContent>
                <CardFooter>
                  <Button
                    type="button"
                    disabled={payingId === booking.id}
                    onClick={() => void handlePayNow(booking)}
                    className="min-h-10 w-full gap-2 bg-indigo-600 text-white hover:bg-indigo-700 sm:w-auto"
                  >
                    {payingId === booking.id ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Starting checkout…</span>
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-4 w-4" />
                        <span>Pay Now (Razorpay)</span>
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Current Active Subscription(s) */}
      {loadingBookings ? (
        <div className="flex items-center justify-center rounded-xl border bg-card p-8">
          <Loader2 className="mr-2 h-6 w-6 animate-spin text-indigo-600" />
          <span className="text-sm text-muted-foreground">
            Checking your active reservations…
          </span>
        </div>
      ) : currentSubscriptions.length > 0 ? (
        <div className="space-y-4">
          {currentSubscriptions.map((activeBooking) => (
            <Card
              key={activeBooking.id}
              className="border-indigo-200 bg-gradient-to-br from-indigo-50/70 to-white shadow-md dark:border-indigo-900 dark:from-indigo-950/20 dark:to-slate-900"
            >
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-3 w-3 rounded-full bg-emerald-500 animate-pulse" />
                    <CardTitle className="text-lg font-bold">
                      Current Active Subscription
                    </CardTitle>
                  </div>
                  <Badge className="bg-emerald-600 text-xs font-medium text-white">
                    Active &amp; Confirmed
                  </Badge>
                </div>
                <CardDescription>
                  Your confirmed subscription for today.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 rounded-xl border border-indigo-100 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4 dark:border-indigo-900/50 dark:bg-slate-800/80">
                  <div className="space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      Reserved Cubicle
                    </span>
                    <div className="flex items-center gap-2 text-xl font-bold text-indigo-700 dark:text-indigo-400">
                      <Armchair className="h-5 w-5" />
                      <span>{activeBooking.seat_identifier}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      Shift
                    </span>
                    <div className="flex items-center gap-1.5 text-sm font-semibold capitalize">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>{activeBooking.shift.replace('_', ' ')}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      Duration
                    </span>
                    <div className="flex items-center gap-1.5 text-sm font-semibold">
                      <CalendarDays className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {format(parseISO(activeBooking.start_date), 'MMM d')} –{' '}
                        {format(
                          parseISO(activeBooking.end_date),
                          'MMM d, yyyy',
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      Plan &amp; Amount
                    </span>
                    <div className="text-sm font-semibold">
                      {activeBooking.plan_name} (
                      {formatINR(activeBooking.amount_paid ?? activeBooking.price)})
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-2 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void openSeatChange(activeBooking)}
                  className="min-h-10 w-full gap-2 sm:w-auto"
                >
                  <Armchair className="h-4 w-4" />
                  <span>Change Seat</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => openMaintenanceModal(activeBooking.seat_id)}
                  className="min-h-10 w-full gap-2 sm:w-auto"
                >
                  <Wrench className="h-4 w-4" />
                  <span>Report Cubicle Issue</span>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
              <div className="text-sm text-muted-foreground">
                <p className="font-semibold text-foreground">
                  No active subscription for today.
                </p>
                <p>Reserve a cubicle for Daily, Weekly, or Monthly study.</p>
              </div>
            </div>
            <Link href="/dashboard/book" className="w-full sm:w-auto">
              <Button className="min-h-10 w-full gap-2 sm:w-auto">
                <span>Book a Cubicle</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Upcoming Subscriptions */}
      {upcomingBookings.length > 0 && (
        <section
          className="space-y-4"
          aria-labelledby="upcoming-subscriptions-title"
        >
          <div>
            <h2
              id="upcoming-subscriptions-title"
              className="text-xl font-bold"
            >
              Upcoming Subscriptions
            </h2>
            <p className="text-sm text-muted-foreground">
              Confirmed bookings sorted by start date.
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {upcomingBookings.map((booking) => {
              const daysUntil = Math.max(
                0,
                Math.round(
                  (new Date(`${dateKey(booking.start_date)}T00:00:00`).getTime() -
                    new Date(`${localTodayKey()}T00:00:00`).getTime()) /
                    86400000,
                ),
              );
              return (
                <Card
                  key={booking.id}
                  className="border-sky-200 dark:border-sky-900"
                >
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <CardTitle className="text-base">
                          {booking.plan_name}
                        </CardTitle>
                        <CardDescription>
                          {booking.seat_identifier} ·{' '}
                          {shiftLabel(booking.shift)}
                        </CardDescription>
                      </div>
                      <Badge variant="secondary">
                        Starts in {daysUntil}{' '}
                        {daysUntil === 1 ? 'day' : 'days'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="text-sm">
                    <p>
                      {format(parseISO(booking.start_date), 'MMM d, yyyy')} –{' '}
                      {format(parseISO(booking.end_date), 'MMM d, yyyy')}
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void openSeatChange(booking)}
                      className="min-h-10 w-full sm:w-auto"
                    >
                      Change Seat
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* Subscription History */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Subscription History</CardTitle>
          <CardDescription>
            Previous bookings and expired subscriptions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            data={pastBookings}
            columns={pastBookingColumns}
            getRowKey={(b) => b.id}
            loading={loadingBookings}
            loadingText="Loading subscription history…"
            defaultPageSize={10}
            maxHeightClassName="max-h-[420px]"
            emptyText="No past subscriptions."
            renderMobileCard={(b) => (
              <article className="space-y-2 rounded-lg border bg-card p-3.5 text-sm shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    {b.seat_identifier} · {b.plan_name}
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    {b.payment_status}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="capitalize">
                    {b.shift.replace('_', ' ')}
                  </span>
                  <span>
                    {format(parseISO(b.start_date), 'MMM d')} –{' '}
                    {format(parseISO(b.end_date), 'MMM d, yyyy')}
                  </span>
                </div>
                <div className="text-xs font-semibold">
                  Paid: {formatINR(b.amount_paid ?? b.price)}
                </div>
              </article>
            )}
          />
        </CardContent>
      </Card>

      {/* Self-Service Seat Change Modal */}
      {seatChangeTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSeatChangeTarget(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="change-seat-title"
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl border bg-background shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 border-b p-5">
              <div>
                <h2 id="change-seat-title" className="text-lg font-semibold">
                  Change cubicle
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Choose an operational cubicle available for{' '}
                  {dateKey(seatChangeTarget.start_date) > localTodayKey()
                    ? dateKey(seatChangeTarget.start_date)
                    : localTodayKey()}{' '}
                  through {dateKey(seatChangeTarget.end_date)} (
                  {shiftLabel(seatChangeTarget.shift)}).
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close change cubicle dialog"
                onClick={() => setSeatChangeTarget(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-3 p-5">
              {loadingSeatChangeOptions ? (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Finding available cubicles…</span>
                </div>
              ) : seatChangeOptions.length ? (
                seatChangeOptions.map((seat) => (
                  <div
                    key={seat.id}
                    className="flex flex-col justify-between gap-3 rounded-lg border p-3 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-semibold">{seat.seat_identifier}</p>
                      <p className="text-xs text-muted-foreground">
                        Operational and conflict-free for the remaining dates
                      </p>
                    </div>
                    <Button
                      type="button"
                      onClick={() => void changeStudentSeat(seat.id)}
                      disabled={changingSeat}
                      className="min-h-10 w-full sm:w-auto"
                    >
                      {changingSeat ? 'Changing…' : 'Choose seat'}
                    </Button>
                  </div>
                ))
              ) : (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No other operational cubicles are available for this
                  subscription.
                </p>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
