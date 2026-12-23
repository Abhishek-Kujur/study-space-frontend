'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { api } from '@/lib/api';
import { CubicleHelper } from '@/lib/CubicleHelper';
import {
  type Booking,
  type Seat,
  type SeatAvailabilityFilter,
  type SeatShiftFilter,
  errorMessage,
  localDateInput,
  matchesSeatAvailability,
  matchesSeatOpenShift,
} from '../_components/admin-types';
import { useAdminPortal } from '../_components/AdminPortalContext';
import { CapacityManagerCard } from './_components/CapacityManagerCard';
import { CubicleFloorGrid } from './_components/CubicleFloorGrid';
import { ReassignSubscriptionCard } from './_components/ReassignSubscriptionCard';

export default function AdminCubiclesPage() {
  const { isAdmin } = useAdminPortal();
  const [seats, setSeats] = useState<Seat[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [seatDate, setSeatDate] = useState(localDateInput);
  const [seatSearch, setSeatSearch] = useState('');
  const [seatSort, setSeatSort] = useState('number');
  const [seatViewMode, setSeatViewMode] = useState<'grid' | 'table'>('grid');
  const [seatRangeFilter, setSeatRangeFilter] = useState('all');
  const [seatAvailabilityFilter, setSeatAvailabilityFilter] =
    useState<SeatAvailabilityFilter>('all');
  const [seatShiftFilter, setSeatShiftFilter] =
    useState<SeatShiftFilter>('any');
  const [capacityInput, setCapacityInput] = useState('');
  const [updatingCapacity, setUpdatingCapacity] = useState(false);
  const [capacityWarning, setCapacityWarning] = useState<string | null>(null);
  const [loadingSeats, setLoadingSeats] = useState(false);

  const reassignmentForm = useForm<{
    booking_id: string;
    new_seat_id: string;
  }>({ defaultValues: { booking_id: '', new_seat_id: '' } });

  const loadBookings = useCallback(async () => {
    try {
      const res = await api.get<{ bookings: Booking[] }>('/bookings');
      setBookings(res.bookings);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }, []);

  const loadSeatAssignments = useCallback(async () => {
    if (!seatDate) return;
    setLoadingSeats(true);
    try {
      const result = await api.get<{ seats: Seat[] }>('/seats', {
        params: { date: seatDate, shift: 'all' },
      });
      setSeats(result.seats);
      setCapacityInput((prev) =>
        prev === '' ? String(result.seats.length) : prev,
      );
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoadingSeats(false);
    }
  }, [seatDate]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    void loadSeatAssignments();
  }, [loadSeatAssignments]);

  const adjustCapacity = (delta: number) => {
    const parsed = Number.parseInt(capacityInput, 10);
    const current = Number.isFinite(parsed) ? parsed : seats.length || 20;
    setCapacityInput(String(Math.min(500, Math.max(1, current + delta))));
  };

  const handleUpdateCapacity = async (event: React.FormEvent) => {
    event.preventDefault();
    const targetCount = Number.parseInt(capacityInput, 10);
    if (!Number.isInteger(targetCount) || targetCount < 1 || targetCount > 500) {
      toast.error('Target cubicle count must be an integer between 1 and 500.');
      return;
    }
    if (
      seats.length > 0 &&
      targetCount < seats.length &&
      !window.confirm(
        `Decrease cubicle capacity from ${seats.length} to ${targetCount}? Unused highest-numbered cubicles will be removed; cubicles with bookings will be preserved.`,
      )
    ) {
      return;
    }
    setUpdatingCapacity(true);
    setCapacityWarning(null);
    try {
      const res = await api.post<{
        current_count: number;
        added: number;
        removed: number;
        warning: string | null;
      }>('/seats/capacity', { target_count: targetCount });
      setCapacityInput(String(res.current_count));
      if (res.warning) {
        setCapacityWarning(res.warning);
        toast(res.warning, { icon: '⚠️', duration: 6000 });
      }
      if (res.added > 0) {
        toast.success(
          `Added ${res.added} cubicle(s). Total capacity: ${res.current_count}.`,
        );
      } else if (res.removed > 0) {
        toast.success(
          res.warning
            ? `Removed ${res.removed} unused cubicle(s) before stopping at ${res.current_count}.`
            : `Removed ${res.removed} cubicle(s). Total capacity: ${res.current_count}.`,
        );
      } else if (!res.warning) {
        toast.success(`Capacity remains at ${res.current_count} cubicles.`);
      }
      await loadSeatAssignments();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setUpdatingCapacity(false);
    }
  };

  const setOperational = useCallback(
    async (seat: Seat) => {
      try {
        await api.patch(`/seats/${seat.id}/operational`, {
          is_operational: !seat.is_operational,
        });
        toast.success(`${seat.seat_identifier} updated.`);
        await Promise.all([loadBookings(), loadSeatAssignments()]);
      } catch (error) {
        toast.error(errorMessage(error));
      }
    },
    [loadBookings, loadSeatAssignments],
  );

  const submitReassignment = reassignmentForm.handleSubmit(async (values) => {
    try {
      await api.post(`/bookings/${values.booking_id}/reassign`, {
        new_seat_id: Number(values.new_seat_id),
      });
      toast.success('Future seat allocations moved.');
      reassignmentForm.reset();
      await Promise.all([loadBookings(), loadSeatAssignments()]);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  });

  const seatRangeBlocks = useMemo(() => {
    if (seats.length <= 30) return [];
    const maxNum = seats.reduce(
      (max, seat) => Math.max(max, CubicleHelper.parseNumber(seat.seat_identifier)),
      seats.length,
    );
    const blocks: Array<{ id: string; label: string; start: number; end: number }> = [];
    for (let start = 1; start <= maxNum; start += 50) {
      const end = Math.min(start + 49, maxNum);
      blocks.push({ id: `${start}-${end}`, label: `C${start}–C${end}`, start, end });
    }
    return blocks;
  }, [seats]);

  const activeSeatRangeBlock = useMemo(() => {
    if (seats.length <= 30 || seatRangeFilter === 'all') return null;
    return seatRangeBlocks.find((b) => b.id === seatRangeFilter) ?? null;
  }, [seats.length, seatRangeFilter, seatRangeBlocks]);

  const blockScopedSeats = useMemo(() => {
    if (!activeSeatRangeBlock) return seats;
    return seats.filter((seat) => {
      const num = CubicleHelper.parseNumber(seat.seat_identifier);
      return num >= activeSeatRangeBlock.start && num <= activeSeatRangeBlock.end;
    });
  }, [seats, activeSeatRangeBlock]);

  const seatAvailabilityCounts = useMemo(
    () => ({
      all: blockScopedSeats.length,
      available: blockScopedSeats.filter((s) => matchesSeatAvailability(s, 'available')).length,
      unbooked: blockScopedSeats.filter((s) => matchesSeatAvailability(s, 'unbooked')).length,
      booked: blockScopedSeats.filter((s) => matchesSeatAvailability(s, 'booked')).length,
      offline: blockScopedSeats.filter((s) => matchesSeatAvailability(s, 'offline')).length,
    }),
    [blockScopedSeats],
  );

  const seatShiftCounts = useMemo(
    () => ({
      any: blockScopedSeats.length,
      first_half: blockScopedSeats.filter((s) => matchesSeatOpenShift(s, 'first_half')).length,
      second_half: blockScopedSeats.filter((s) => matchesSeatOpenShift(s, 'second_half')).length,
      full: blockScopedSeats.filter((s) => matchesSeatOpenShift(s, 'full')).length,
    }),
    [blockScopedSeats],
  );

  const visibleSeats = useMemo(() => {
    const query = seatSearch.trim().toLowerCase();
    return blockScopedSeats
      .filter((seat) => {
        if (!matchesSeatAvailability(seat, seatAvailabilityFilter)) return false;
        if (!matchesSeatOpenShift(seat, seatShiftFilter)) return false;
        return (
          !query ||
          seat.seat_identifier.toLowerCase().includes(query) ||
          seat.allocations.some((allocation) =>
            `${allocation.user_name} ${allocation.user_email}`
              .toLowerCase()
              .includes(query),
          )
        );
      })
      .slice()
      .sort((a, b) => {
        const idCmp = a.seat_identifier.localeCompare(b.seat_identifier, undefined, {
          numeric: true,
        });
        if (seatSort === 'occupied') {
          return Number(b.allocations.length > 0) - Number(a.allocations.length > 0) || idCmp;
        }
        if (seatSort === 'available') {
          return Number(a.allocations.length > 0) - Number(b.allocations.length > 0) || idCmp;
        }
        if (seatSort === 'offline') {
          return Number(a.is_operational) - Number(b.is_operational) || idCmp;
        }
        return idCmp;
      });
  }, [blockScopedSeats, seatAvailabilityFilter, seatShiftFilter, seatSearch, seatSort]);

  const activeBookings = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    return bookings.filter(
      (item) => item.payment_status === 'completed' && item.end_date >= todayIso,
    );
  }, [bookings]);

  const operationalSeats = useMemo(
    () => seats.filter((s) => s.is_operational),
    [seats],
  );

  return (
    <div className="space-y-6">
      {isAdmin && (
        <CapacityManagerCard
          currentCount={seats.length}
          capacityInput={capacityInput}
          updatingCapacity={updatingCapacity}
          capacityWarning={capacityWarning}
          onCapacityInputChange={setCapacityInput}
          onAdjustCapacity={adjustCapacity}
          onSubmitCapacity={handleUpdateCapacity}
        />
      )}

      <CubicleFloorGrid
        totalSeats={seats.length}
        seatDate={seatDate}
        seatSearch={seatSearch}
        seatSort={seatSort}
        seatViewMode={seatViewMode}
        seatRangeBlocks={seatRangeBlocks}
        activeSeatRangeBlock={activeSeatRangeBlock}
        seatAvailabilityFilter={seatAvailabilityFilter}
        seatAvailabilityCounts={seatAvailabilityCounts}
        seatShiftFilter={seatShiftFilter}
        seatShiftCounts={seatShiftCounts}
        visibleSeats={visibleSeats}
        loadingSeats={loadingSeats}
        onRefresh={() => void Promise.all([loadBookings(), loadSeatAssignments()])}
        onDateChange={setSeatDate}
        onSearchChange={setSeatSearch}
        onSortChange={setSeatSort}
        onViewModeChange={setSeatViewMode}
        onRangeChange={setSeatRangeFilter}
        onAvailabilityFilterChange={setSeatAvailabilityFilter}
        onShiftFilterChange={setSeatShiftFilter}
        onToggleOperational={(seat) => void setOperational(seat)}
      />

      <ReassignSubscriptionCard
        form={reassignmentForm}
        activeBookings={activeBookings}
        operationalSeats={operationalSeats}
        onSubmit={submitReassignment}
      />
    </div>
  );
}
