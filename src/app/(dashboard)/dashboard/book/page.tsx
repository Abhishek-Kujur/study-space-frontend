'use client';

import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { format, parseISO, startOfDay } from 'date-fns';
import {
  Armchair,
  Check,
  CheckCircle2,
  Layers,
  Loader2,
  RotateCcw,
  Search,
  WalletCards,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { formatShiftRange } from '@/lib/shiftHours';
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
import { DatePicker, ReadOnlyDate } from '@/components/ui/date-picker';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useStudentPortal } from '../_components/StudentPortalContext';
import {
  DURATIONS,
  type Duration,
  SHIFTS,
  type Seat,
  type SeatAvailability,
  type Shift,
  dateKey,
  formatINR,
  getBookingOverlap,
  getCubicleNumber,
  noSeats,
  optionClass,
  previewBookingSchedule,
  shiftLabel,
} from '../_components/student-types';

interface BookingFormValues {
  duration: Duration;
  shift: Shift;
  startDate: Date | undefined;
  seatId: number | null;
  useWalletCredit: boolean;
}

type CubicleStatusFilter = 'all' | 'available' | 'booked' | 'offline';
type CubicleSortOption = 'id_asc' | 'available_first' | 'id_desc';
type CubicleDisplayStatus = 'available' | 'booked' | 'offline';

interface CubicleCardItem {
  identifier: string;
  seat: Seat | undefined;
  status: CubicleDisplayStatus;
}

export default function StudentBookCubiclePage() {
  const {
    bookings,
    loadingBookings,
    pricingPlans,
    creditBalance,
    closures,
    seatDirectory,
    todayStr,
    availabilityRevision,
    bumpAvailabilityRevision,
    refreshUserData,
  } = useStudentPortal();

  const bookingForm = useForm<BookingFormValues>({
    defaultValues: {
      duration: 'daily',
      shift: 'full',
      startDate: undefined,
      seatId: null,
      useWalletCredit: false,
    },
  });

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { isSubmitting },
  } = bookingForm;

  const selectedDuration = watch('duration');
  const shift = watch('shift');
  const startDate = watch('startDate');
  const selectedSeatId = watch('seatId');
  const useWalletCredit = watch('useWalletCredit');

  const [seatRangeFilter, setSeatRangeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<CubicleStatusFilter>('all');
  const [sortOption, setSortOption] = useState<CubicleSortOption>('id_asc');
  const [searchQuery, setSearchQuery] = useState('');
  const [justBooked, setJustBooked] = useState(false);

  useEffect(() => {
    setValue('startDate', startOfDay(new Date()));
  }, [setValue]);

  const durationPlans = useMemo(
    () => pricingPlans.filter((plan) => plan.duration_type === selectedDuration),
    [pricingPlans, selectedDuration],
  );
  const selectedPlan = durationPlans.find((plan) => plan.shift_type === shift);

  const closedDateKeys = useMemo(
    () => new Set(closures.map((closure) => closure.closure_date)),
    [closures],
  );
  const closedDates = useMemo(
    () => [...closedDateKeys].map((date) => new Date(`${date}T00:00:00`)),
    [closedDateKeys],
  );

  const activeDays = DURATIONS.find(
    (tier) => tier.value === selectedDuration,
  )!.days;
  const startKey = startDate ? format(startDate, 'yyyy-MM-dd') : '';
  const startsOnClosure = closedDateKeys.has(startKey);
  const preview =
    startDate && todayStr && startKey >= todayStr
      ? previewBookingSchedule(startDate, activeDays, closedDateKeys)
      : null;

  const [availability, setAvailability] = useState<{
    key: string;
    result?: SeatAvailability;
    error?: string;
  } | null>(null);

  const pricingPlanId = selectedPlan?.id;
  const previewEndKey = preview ? format(preview.endDate, 'yyyy-MM-dd') : '';
  const availabilityKey =
    pricingPlanId && previewEndKey
      ? JSON.stringify([
          pricingPlanId,
          startKey,
          previewEndKey,
          shift,
          availabilityRevision,
        ])
      : null;
  const currentAvailability =
    availability?.key === availabilityKey ? availability : null;
  const availableSeats = currentAvailability?.result?.seats ?? noSeats;
  const loadingSeats = availabilityKey !== null && !currentAvailability;
  const confirmedSchedule = currentAvailability?.result?.query;
  const endDate = confirmedSchedule
    ? new Date(`${confirmedSchedule.end_date}T00:00:00`)
    : currentAvailability?.error
      ? undefined
      : preview?.endDate;
  const closedDaysSkipped =
    confirmedSchedule?.closed_days_skipped ?? preview?.closedDaysSkipped ?? 0;

  const bookingOverlap =
    selectedPlan && endDate
      ? getBookingOverlap(
          bookings,
          confirmedSchedule?.allocation_dates ??
            preview?.allocationDates ??
            [],
          selectedPlan.duration_type,
          selectedPlan.shift_type,
        )
      : null;
  const visibleBookingOverlap =
    justBooked && !selectedSeatId ? null : bookingOverlap;
  const bookingBlocked = visibleBookingOverlap?.kind === 'blocked';

  useEffect(() => {
    setValue('seatId', null);
    if (!availabilityKey) return;

    const controller = new AbortController();
    void api
      .get<SeatAvailability>('/seats/availability', {
        params: { start_date: startKey, pricing_plan_id: pricingPlanId },
        signal: controller.signal,
      })
      .then((result) => {
        if (!controller.signal.aborted) {
          setAvailability({ key: availabilityKey, result });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const apiError = (
          error as { response?: { data?: { error?: string } } }
        ).response?.data?.error;
        setAvailability({
          key: availabilityKey,
          error: apiError || 'Could not check cubicle availability.',
        });
      });

    return () => controller.abort();
  }, [availabilityKey, startKey, pricingPlanId, setValue]);

  const changePlanSelection = (duration: Duration, nextShift: Shift) => {
    setJustBooked(false);
    setValue('duration', duration);
    setValue('shift', nextShift);
    setValue('seatId', null);
  };

  const changeDuration = (duration: Duration) => {
    if (duration === selectedDuration) return;
    const plansForDuration = pricingPlans.filter(
      (plan) => plan.duration_type === duration,
    );
    const nextShift =
      duration === 'daily'
        ? 'full'
        : (plansForDuration.find((plan) => plan.shift_type === shift)
            ?.shift_type ??
          plansForDuration.find((plan) => plan.shift_type === 'full')
            ?.shift_type ??
          plansForDuration[0]?.shift_type ??
          'full');
    changePlanSelection(duration, nextShift);
  };

  const orderedSeats = useMemo(() => {
    if (seatDirectory.length > 0) return seatDirectory;
    if (availableSeats.length > 0) return availableSeats;
    return Array.from({ length: 20 }, (_, i) => ({
      id: i + 1,
      seat_identifier: `C${i + 1}`,
      is_operational: true,
    }));
  }, [seatDirectory, availableSeats]);

  const allSeatIdentifiers = useMemo(
    () => orderedSeats.map((s) => s.seat_identifier),
    [orderedSeats],
  );
  const totalCubicles =
    seatDirectory.length > 0
      ? seatDirectory.length
      : allSeatIdentifiers.length;

  const seatRangeBlocks = useMemo(() => {
    if (totalCubicles <= 30) return [];
    const maxNum = orderedSeats.reduce(
      (max, seat) => Math.max(max, getCubicleNumber(seat.seat_identifier)),
      totalCubicles,
    );
    const blocks: Array<{
      id: string;
      label: string;
      start: number;
      end: number;
    }> = [];
    for (let start = 1; start <= maxNum; start += 50) {
      const end = Math.min(start + 49, maxNum);
      blocks.push({
        id: `${start}-${end}`,
        label: `C${start}–C${end}`,
        start,
        end,
      });
    }
    return blocks;
  }, [orderedSeats, totalCubicles]);

  const availableSeatMap = useMemo(() => {
    const map = new Map<string, Seat>();
    availableSeats.forEach((s) => map.set(s.seat_identifier, s));
    return map;
  }, [availableSeats]);

  const seatDirectoryByName = useMemo(
    () =>
      new Map(seatDirectory.map((seat) => [seat.seat_identifier, seat])),
    [seatDirectory],
  );

  const activeRangeBlock = useMemo(() => {
    if (totalCubicles <= 30 || seatRangeFilter === 'all') return null;
    return seatRangeBlocks.find((b) => b.id === seatRangeFilter) ?? null;
  }, [totalCubicles, seatRangeFilter, seatRangeBlocks]);

  const blockScopedCubicles = useMemo<CubicleCardItem[]>(() => {
    return allSeatIdentifiers
      .filter((identifier) => {
        if (!activeRangeBlock) return true;
        const num = getCubicleNumber(identifier);
        return num >= activeRangeBlock.start && num <= activeRangeBlock.end;
      })
      .map((identifier) => {
        const seat = availableSeatMap.get(identifier);
        const directorySeat = seatDirectoryByName.get(identifier);
        const isOffline = directorySeat
          ? !directorySeat.is_operational
          : false;
        const status: CubicleDisplayStatus = isOffline
          ? 'offline'
          : seat
            ? 'available'
            : 'booked';
        return { identifier, seat, status };
      });
  }, [
    allSeatIdentifiers,
    activeRangeBlock,
    availableSeatMap,
    seatDirectoryByName,
  ]);

  const statusCounts = useMemo(() => {
    let available = 0;
    let booked = 0;
    let offline = 0;
    for (const item of blockScopedCubicles) {
      if (item.status === 'available') available += 1;
      else if (item.status === 'booked') booked += 1;
      else offline += 1;
    }
    return {
      all: blockScopedCubicles.length,
      available,
      booked,
      offline,
    };
  }, [blockScopedCubicles]);

  const visibleCubicles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = blockScopedCubicles.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (query && !item.identifier.toLowerCase().includes(query)) return false;
      return true;
    });

    const priority: Record<CubicleDisplayStatus, number> = {
      available: 0,
      booked: 1,
      offline: 2,
    };

    return filtered.slice().sort((a, b) => {
      if (sortOption === 'id_desc') {
        return b.identifier.localeCompare(a.identifier, undefined, {
          numeric: true,
        });
      }
      if (sortOption === 'available_first') {
        const rankDiff = priority[a.status] - priority[b.status];
        if (rankDiff !== 0) return rankDiff;
      }
      return a.identifier.localeCompare(b.identifier, undefined, {
        numeric: true,
      });
    });
  }, [blockScopedCubicles, statusFilter, searchQuery, sortOption]);

  const hasActiveFilters =
    statusFilter !== 'all' ||
    sortOption !== 'id_asc' ||
    searchQuery.trim() !== '' ||
    activeRangeBlock !== null;

  const resetFilters = () => {
    setStatusFilter('all');
    setSortOption('id_asc');
    setSearchQuery('');
    setSeatRangeFilter('all');
  };

  const baseFee = selectedPlan ? Number(selectedPlan.price) : 0;
  const walletDeduction =
    selectedPlan && useWalletCredit && creditBalance > 0
      ? Math.min(baseFee, creditBalance)
      : 0;
  const payableTotal = Math.max(0, baseFee - walletDeduction);
  const selectedSeatLabel = selectedSeatId
    ? availableSeats.find((s) => s.id === selectedSeatId)?.seat_identifier ||
      'Selected'
    : 'None selected';
  const durationLabel =
    DURATIONS.find((d) => d.value === selectedDuration)?.label ??
    selectedDuration;

  const handleBookSeat = async (values: BookingFormValues) => {
    if (
      bookingBlocked ||
      loadingBookings ||
      !values.seatId ||
      !values.startDate
    )
      return;
    const plan = pricingPlans.find(
      (item) =>
        item.duration_type === values.duration &&
        item.shift_type === values.shift,
    );
    if (!plan || !availableSeats.some((seat) => seat.id === values.seatId))
      return;

    const startStr = format(values.startDate, 'yyyy-MM-dd');

    try {
      await api.post('/bookings', {
        seat_id: values.seatId,
        pricing_plan_id: plan.id,
        start_date: startStr,
        shift: values.shift,
        ...(values.useWalletCredit ? { use_wallet_credit: true } : {}),
      });

      toast.success('🎉 Booking confirmed! Your study space is reserved.');
      setValue('seatId', null);
      setValue('useWalletCredit', false);
      setJustBooked(true);
      bumpAvailabilityRevision();
      await refreshUserData();
    } catch (error: unknown) {
      const apiErr = error as {
        response?: {
          status?: number;
          data?: { message?: string; error?: string };
        };
        message?: string;
      };
      const msg =
        apiErr.response?.data?.message ||
        apiErr.response?.data?.error ||
        apiErr.message ||
        'Booking failed due to a seat conflict.';
      toast.error(msg);
      if (apiErr.response?.status === 409) {
        bumpAvailabilityRevision();
        await refreshUserData();
      }
    }
  };

  return (
    <Form {...bookingForm}>
      <form onSubmit={handleSubmit(handleBookSeat)}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Row 1 (col-span-12): Horizontal Plan & Timing Card */}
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
                {/* Column 1 — Duration */}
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
                          ? tierPlans.filter(
                              (plan) => plan.shift_type === 'full',
                            )
                          : tierPlans;
                      const startingPrice = offeredPlans.length
                        ? Math.min(
                            ...offeredPlans.map((plan) => Number(plan.price)),
                          )
                        : 0;
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={selectedDuration === value}
                          disabled={!offeredPlans.length}
                          onClick={() => changeDuration(value)}
                          className={optionClass(selectedDuration === value)}
                        >
                          <span className="font-medium">{label}</span>
                          <span className="text-[11px]">
                            {offeredPlans.length
                              ? value === 'daily'
                                ? formatINR(startingPrice)
                                : `From ${formatINR(startingPrice)}`
                              : 'Unavailable'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Column 2 — Time Shift */}
                <fieldset className="space-y-2">
                  <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Daily Time Shift
                  </legend>
                  <div className="grid grid-cols-3 gap-2">
                    {SHIFTS.map(({ value, label }) => {
                      const allowed =
                        selectedDuration !== 'daily' || value === 'full';
                      const plan = allowed
                        ? durationPlans.find(
                            (item) => item.shift_type === value,
                          )
                        : undefined;
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={shift === value}
                          disabled={!plan}
                          onClick={() => {
                            if (value !== shift)
                              changePlanSelection(selectedDuration, value);
                          }}
                          className={optionClass(shift === value)}
                        >
                          <span className="font-medium">{label}</span>
                          {plan ? (
                            <>
                              <span className="text-[10px] leading-tight">
                                {formatShiftRange(
                                  plan.start_time,
                                  plan.end_time,
                                )}
                              </span>
                              <span>{formatINR(plan.price)}</span>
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

                {/* Column 3 — Reservation Dates */}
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
                                setJustBooked(false);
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
                      The library is closed on this date. Choose another start
                      date.
                    </p>
                  ) : currentAvailability?.error ? (
                    <p role="alert" className="text-xs text-destructive">
                      {currentAvailability.error}
                    </p>
                  ) : (
                    endDate &&
                    closedDaysSkipped > 0 && (
                      <p className="text-xs text-muted-foreground">
                        Extended by {closedDaysSkipped}{' '}
                        {closedDaysSkipped === 1 ? 'day' : 'days'} for closures
                        ({activeDays} active {activeDays === 1 ? 'day' : 'days'}
                        ).
                      </p>
                    )
                  )}
                </div>
              </div>

              {/* Horizontal Summary Footer Bar */}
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
                              (Available: {formatINR(creditBalance)})
                            </span>
                          </FormLabel>
                        </FormItem>
                      )}
                    />
                  ) : (
                    <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                      <WalletCards className="h-4 w-4 shrink-0" />
                      <span>Wallet Credit Available: {formatINR(0)}</span>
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
                      {selectedPlan ? formatINR(baseFee) : '—'}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Row 2, Left (lg:col-span-8): 2. Select an Available Cubicle */}
          <Card className="flex flex-col shadow-sm lg:col-span-8">
            <CardHeader className="space-y-3 pb-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Armchair className="h-5 w-5 text-indigo-600" />
                    <span>2. Select an Available Cubicle</span>
                  </CardTitle>
                  <CardDescription>
                    Real-time spatial floor map of {totalCubicles} dedicated
                    study desks
                  </CardDescription>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <span className="size-2.5 rounded-full bg-emerald-500" />
                    Available
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <span className="size-2.5 rounded-full bg-rose-400" />
                    Booked
                  </span>
                  {seatDirectory.some((seat) => !seat.is_operational) && (
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <span className="size-2.5 rounded-full bg-amber-500" />
                      Offline
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <span className="size-2.5 rounded-full bg-indigo-600" />
                    Selected
                  </span>
                </div>
              </div>

              {/* Client-Side Filter, Sort & Search Toolbar */}
              <div className="space-y-2.5 rounded-xl border bg-muted/25 p-3">
                {totalCubicles > 30 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-xs font-semibold text-muted-foreground">
                      Range:
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant={!activeRangeBlock ? 'default' : 'outline'}
                      className="h-7 px-2.5 text-xs"
                      onClick={() => setSeatRangeFilter('all')}
                    >
                      All ({totalCubicles})
                    </Button>
                    {seatRangeBlocks.map((block) => (
                      <Button
                        key={block.id}
                        type="button"
                        size="sm"
                        variant={
                          activeRangeBlock?.id === block.id
                            ? 'default'
                            : 'outline'
                        }
                        className="h-7 px-2.5 text-xs"
                        onClick={() => setSeatRangeFilter(block.id)}
                      >
                        {block.label}
                      </Button>
                    ))}
                  </div>
                )}

                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        ['all', 'All', statusCounts.all],
                        ['available', 'Available', statusCounts.available],
                        ['booked', 'Booked', statusCounts.booked],
                        ['offline', 'Offline', statusCounts.offline],
                      ] as const
                    ).map(([id, label, count]) => (
                      <Button
                        key={id}
                        type="button"
                        size="sm"
                        variant={statusFilter === id ? 'default' : 'outline'}
                        onClick={() => setStatusFilter(id)}
                        className="h-8 px-2.5 text-xs"
                      >
                        {label} ({count})
                      </Button>
                    ))}
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="Find ID (e.g. C12)…"
                        aria-label="Search cubicle ID"
                        className="h-9 w-full pr-8 pl-8 text-xs sm:w-40"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          aria-label="Clear cubicle search"
                          onClick={() => setSearchQuery('')}
                          className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <select
                      aria-label="Sort cubicles"
                      value={sortOption}
                      onChange={(event) =>
                        setSortOption(event.target.value as CubicleSortOption)
                      }
                      className="h-9 rounded-md border border-input bg-background px-2.5 text-xs text-foreground"
                    >
                      <option value="id_asc">Cubicle ID (Asc)</option>
                      <option value="available_first">Available First</option>
                      <option value="id_desc">Cubicle ID (Desc)</option>
                    </select>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="text-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Quiet Study Zone (Desk Cubicles{' '}
                  {allSeatIdentifiers[0] ?? 'C1'} –{' '}
                  {allSeatIdentifiers[allSeatIdentifiers.length - 1] ?? 'C20'})
                </span>
              </div>

              {loadingSeats ? (
                <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border/60 bg-muted/20 py-20">
                  <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                  <span className="text-sm text-muted-foreground">
                    Checking seat availability for selected dates…
                  </span>
                </div>
              ) : visibleCubicles.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border/60 bg-muted/20 px-4 py-16 text-center">
                  <p className="text-sm text-muted-foreground">
                    No cubicles match the current filter or search query.
                  </p>
                  {hasActiveFilters && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={resetFilters}
                      className="gap-1.5"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset Filters</span>
                    </Button>
                  )}
                </div>
              ) : (
                <div className="max-h-[440px] overflow-y-auto rounded-xl border border-border/60 bg-muted/20 p-3.5 pr-1.5 lg:max-h-[500px]">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                    {visibleCubicles.map(({ identifier, seat, status }) => {
                      const isAvailable = status === 'available';
                      const isOffline = status === 'offline';
                      const isSelected =
                        Boolean(seat) && selectedSeatId === seat?.id;

                      const cardStyles = isSelected
                        ? 'border-indigo-600 bg-indigo-50/90 text-indigo-950 ring-2 ring-indigo-600/80 shadow-sm dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-50 dark:ring-indigo-400/80'
                        : isOffline
                          ? 'cursor-not-allowed border-amber-300/80 bg-amber-50/60 text-amber-900 opacity-85 dark:border-amber-900/70 dark:bg-amber-950/25 dark:text-amber-200'
                          : isAvailable
                            ? 'border-emerald-300/80 bg-card text-foreground hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-sm dark:border-emerald-800/70'
                            : 'cursor-not-allowed border-rose-200 bg-rose-50/60 text-rose-700 opacity-80 dark:border-rose-900/60 dark:bg-rose-950/20 dark:text-rose-300';

                      const pillClass = isSelected
                        ? 'border-indigo-600/40 bg-indigo-600 text-white'
                        : isOffline
                          ? 'border-amber-300 bg-amber-100/80 text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          : isAvailable
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : 'border-rose-200 bg-rose-100/80 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300';

                      return (
                        <button
                          key={identifier}
                          type="button"
                          disabled={!isAvailable}
                          aria-pressed={isSelected}
                          onClick={() => {
                            if (seat) {
                              setJustBooked(false);
                              setValue('seatId', seat.id, {
                                shouldValidate: true,
                              });
                            }
                          }}
                          className={`flex min-h-[88px] flex-col justify-between rounded-xl border p-3.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${cardStyles}`}
                        >
                          <div className="flex w-full items-start justify-between gap-2">
                            <span className="text-base font-bold tracking-tight">
                              {identifier}
                            </span>
                            <span
                              className={`flex size-6 shrink-0 items-center justify-center rounded-lg ${
                                isSelected
                                  ? 'bg-indigo-600 text-white'
                                  : isOffline
                                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                    : isAvailable
                                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                      : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                              }`}
                            >
                              {isSelected ? (
                                <Check className="h-3.5 w-3.5" />
                              ) : (
                                <Armchair className="h-3.5 w-3.5" />
                              )}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2">
                            <Badge
                              variant="outline"
                              className={`h-5 gap-1 px-2 text-[11px] font-medium ${pillClass}`}
                            >
                              <span
                                className={`size-1.5 rounded-full ${
                                  isSelected
                                    ? 'bg-white'
                                    : isOffline
                                      ? 'bg-amber-500'
                                      : isAvailable
                                        ? 'bg-emerald-500'
                                        : 'bg-rose-500'
                                }`}
                              />
                              {isSelected
                                ? 'Selected'
                                : isOffline
                                  ? 'Offline'
                                  : isAvailable
                                    ? 'Available'
                                    : 'Booked'}
                            </Badge>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                <span>
                  Showing {visibleCubicles.length} of {totalCubicles} cubicles ·{' '}
                  <strong className="text-foreground">
                    {statusCounts.available} available
                  </strong>{' '}
                  for <strong>{shiftLabel(shift)}</strong> shift
                </span>
                <span className="italic">Collision detection active</span>
              </div>
            </CardContent>
          </Card>

          {/* Row 2, Right (lg:col-span-4): Sticky Booking Summary Receipt */}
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
                <span className="font-medium">{shiftLabel(shift)}</span>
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
                  {selectedPlan ? formatINR(baseFee) : '—'}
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
                  {walletDeduction > 0 ? `−${formatINR(walletDeduction)}` : '₹0'}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1 text-sm font-bold">
                <span>Payable Total</span>
                <span className="text-base text-indigo-600 dark:text-indigo-400">
                  {selectedPlan ? formatINR(payableTotal) : '—'}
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
                    {bookingBlocked
                      ? 'Booking conflict'
                      : 'Daily Full Day overlap'}{' '}
                    ·{' '}
                    {format(
                      parseISO(visibleBookingOverlap.date),
                      'MMM d, yyyy',
                    )}
                  </p>
                  <p className="mt-1">{visibleBookingOverlap.message}</p>
                  <ul className="mt-2 list-disc space-y-1 pl-4">
                    {visibleBookingOverlap.passes.map((pass) => (
                      <li key={pass.id}>
                        Cubicle {pass.seat_identifier} ·{' '}
                        {shiftLabel(pass.shift)} ·{' '}
                        {format(
                          parseISO(dateKey(pass.start_date)),
                          'MMM d, yyyy',
                        )}{' '}
                        –{' '}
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
        </div>
      </form>
    </Form>
  );
}
