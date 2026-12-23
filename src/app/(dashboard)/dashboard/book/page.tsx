'use client';

import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { format, startOfDay } from 'date-fns';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { BookingHelper } from '@/lib/BookingHelper';
import {
  CubicleHelper,
  type CubicleDisplayStatus,
  type CubicleSortOption,
  type CubicleStatusFilter,
} from '@/lib/CubicleHelper';
import { Form } from '@/components/ui/form';
import { useStudentPortal } from '../_components/StudentPortalContext';
import {
  DURATIONS,
  type Duration,
  type Seat,
  type SeatAvailability,
  type Shift,
  getBookingOverlap,
  noSeats,
  previewBookingSchedule,
} from '../_components/student-types';
import { PlanSelector } from './_components/PlanSelector';
import { CubiclePickerGrid } from './_components/CubiclePickerGrid';
import { BookingSummaryCard } from './_components/BookingSummaryCard';
import type {
  BookingFormValues,
  CubicleCardItem,
  SeatRangeBlock,
} from './_components/booking-types';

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

  const seatRangeBlocks = useMemo<SeatRangeBlock[]>(() => {
    if (totalCubicles <= 30) return [];
    const maxNum = orderedSeats.reduce(
      (max, seat) => Math.max(max, CubicleHelper.parseNumber(seat.seat_identifier)),
      totalCubicles,
    );
    const blocks: SeatRangeBlock[] = [];
    for (let start = 1; start <= maxNum; start += 50) {
      const end = Math.min(start + 49, maxNum);
      blocks.push({ id: `${start}-${end}`, label: `C${start}–C${end}`, start, end });
    }
    return blocks;
  }, [orderedSeats, totalCubicles]);

  const availableSeatMap = useMemo(() => {
    const map = new Map<string, Seat>();
    availableSeats.forEach((s) => map.set(s.seat_identifier, s));
    return map;
  }, [availableSeats]);

  const seatDirectoryByName = useMemo(
    () => new Map(seatDirectory.map((seat) => [seat.seat_identifier, seat])),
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
        const num = CubicleHelper.parseNumber(identifier);
        return num >= activeRangeBlock.start && num <= activeRangeBlock.end;
      })
      .map((identifier) => {
        const seat = availableSeatMap.get(identifier);
        const directorySeat = seatDirectoryByName.get(identifier);
        const status: CubicleDisplayStatus =
          directorySeat && !directorySeat.is_operational
            ? 'offline'
            : seat
              ? 'available'
              : 'booked';
        return { identifier, seat_identifier: identifier, seat, status };
      });
  }, [allSeatIdentifiers, activeRangeBlock, availableSeatMap, seatDirectoryByName]);

  const statusCounts = useMemo(
    () => CubicleHelper.countByStatus(blockScopedCubicles),
    [blockScopedCubicles],
  );

  const visibleCubicles = useMemo(() => {
    const filtered = CubicleHelper.filter(
      blockScopedCubicles,
      statusFilter,
      searchQuery,
    );
    return CubicleHelper.sort(filtered, sortOption);
  }, [blockScopedCubicles, statusFilter, searchQuery, sortOption]);

  const hasActiveFilters =
    statusFilter !== 'all' ||
    sortOption !== 'id_asc' ||
    searchQuery.trim() !== '' ||
    activeRangeBlock !== null;

  const baseFee = selectedPlan ? Number(selectedPlan.price) : 0;
  const { discount: walletDeduction, payable: payableTotal } =
    BookingHelper.computeWalletDiscount(
      baseFee,
      creditBalance,
      Boolean(selectedPlan && useWalletCredit),
    );
  const selectedSeatLabel = selectedSeatId
    ? availableSeats.find((s) => s.id === selectedSeatId)?.seat_identifier ||
      'Selected'
    : 'None selected';
  const durationLabel =
    DURATIONS.find((d) => d.value === selectedDuration)?.label ??
    selectedDuration;

  const handleBookSeat = async (values: BookingFormValues) => {
    if (bookingBlocked || loadingBookings || !values.seatId || !values.startDate)
      return;
    const plan = pricingPlans.find(
      (item) =>
        item.duration_type === values.duration &&
        item.shift_type === values.shift,
    );
    if (!plan || !availableSeats.some((seat) => seat.id === values.seatId))
      return;

    try {
      await api.post('/bookings', {
        seat_id: values.seatId,
        pricing_plan_id: plan.id,
        start_date: format(values.startDate, 'yyyy-MM-dd'),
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
        response?: { status?: number; data?: { message?: string; error?: string } };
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
          <PlanSelector
            control={control}
            pricingPlans={pricingPlans}
            durationPlans={durationPlans}
            selectedDuration={selectedDuration}
            selectedShift={shift}
            selectedPlan={selectedPlan}
            baseFee={baseFee}
            creditBalance={creditBalance}
            todayStr={todayStr}
            endDate={endDate}
            activeDays={activeDays}
            closedDateKeys={closedDateKeys}
            closedDates={closedDates}
            startsOnClosure={startsOnClosure}
            availabilityError={currentAvailability?.error}
            closedDaysSkipped={closedDaysSkipped}
            onChangeDuration={changeDuration}
            onChangeShift={(nextShift) =>
              changePlanSelection(selectedDuration, nextShift)
            }
            onStartDateChange={() => setJustBooked(false)}
          />

          <CubiclePickerGrid
            totalCubicles={totalCubicles}
            hasOfflineSeats={seatDirectory.some((seat) => !seat.is_operational)}
            seatRangeBlocks={seatRangeBlocks}
            activeRangeBlock={activeRangeBlock}
            statusFilter={statusFilter}
            statusCounts={statusCounts}
            searchQuery={searchQuery}
            sortOption={sortOption}
            allSeatIdentifiers={allSeatIdentifiers}
            visibleCubicles={visibleCubicles}
            loadingSeats={loadingSeats}
            hasActiveFilters={hasActiveFilters}
            selectedSeatId={selectedSeatId}
            shift={shift}
            onRangeChange={setSeatRangeFilter}
            onStatusFilterChange={setStatusFilter}
            onSearchChange={setSearchQuery}
            onSortChange={setSortOption}
            onResetFilters={() => {
              setStatusFilter('all');
              setSortOption('id_asc');
              setSearchQuery('');
              setSeatRangeFilter('all');
            }}
            onSelectSeat={(seatId) => {
              setJustBooked(false);
              setValue('seatId', seatId, { shouldValidate: true });
            }}
          />

          <BookingSummaryCard
            control={control}
            selectedSeatId={selectedSeatId}
            selectedSeatLabel={selectedSeatLabel}
            durationLabel={durationLabel}
            shift={shift}
            startDate={startDate}
            endDate={endDate}
            selectedPlan={selectedPlan}
            baseFee={baseFee}
            walletDeduction={walletDeduction}
            payableTotal={payableTotal}
            visibleBookingOverlap={visibleBookingOverlap}
            bookingBlocked={bookingBlocked}
            loadingSeats={loadingSeats}
            loadingBookings={loadingBookings}
            isSubmitting={isSubmitting}
          />
        </div>
      </form>
    </Form>
  );
}
