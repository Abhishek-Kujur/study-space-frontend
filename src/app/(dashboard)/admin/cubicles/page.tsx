'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { api } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DataTable,
  type DataTableColumn,
} from '@/components/ui/data-table';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  type Booking,
  type Seat,
  type SeatAvailabilityFilter,
  type SeatShiftFilter,
  type SeatStatusKey,
  dateLabel,
  errorMessage,
  getCubicleNumber,
  getSeatScheduleStatus,
  localDateInput,
  matchesSeatAvailability,
  matchesSeatOpenShift,
  shiftLabel,
  shortDate,
} from '../_components/admin-types';
import { useAdminPortal } from '../_components/AdminPortalContext';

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
    const next = Math.min(500, Math.max(1, current + delta));
    setCapacityInput(String(next));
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
        previous_count: number;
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
      } else if (res.removed > 0 && !res.warning) {
        toast.success(
          `Removed ${res.removed} cubicle(s). Total capacity: ${res.current_count}.`,
        );
      } else if (res.removed > 0 && res.warning) {
        toast.success(
          `Removed ${res.removed} unused cubicle(s) before stopping at ${res.current_count}.`,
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
      (max, seat) => Math.max(max, getCubicleNumber(seat.seat_identifier)),
      seats.length,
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
  }, [seats]);

  const activeSeatRangeBlock = useMemo(() => {
    if (seats.length <= 30 || seatRangeFilter === 'all') return null;
    return seatRangeBlocks.find((b) => b.id === seatRangeFilter) ?? null;
  }, [seats.length, seatRangeFilter, seatRangeBlocks]);

  const blockScopedSeats = useMemo(() => {
    if (!activeSeatRangeBlock) return seats;
    return seats.filter((seat) => {
      const num = getCubicleNumber(seat.seat_identifier);
      return (
        num >= activeSeatRangeBlock.start && num <= activeSeatRangeBlock.end
      );
    });
  }, [seats, activeSeatRangeBlock]);

  const seatAvailabilityCounts = useMemo(
    () => ({
      all: blockScopedSeats.length,
      available: blockScopedSeats.filter((s) =>
        matchesSeatAvailability(s, 'available'),
      ).length,
      unbooked: blockScopedSeats.filter((s) =>
        matchesSeatAvailability(s, 'unbooked'),
      ).length,
      booked: blockScopedSeats.filter((s) =>
        matchesSeatAvailability(s, 'booked'),
      ).length,
      offline: blockScopedSeats.filter((s) =>
        matchesSeatAvailability(s, 'offline'),
      ).length,
    }),
    [blockScopedSeats],
  );

  const seatShiftCounts = useMemo(
    () => ({
      any: blockScopedSeats.length,
      first_half: blockScopedSeats.filter((s) =>
        matchesSeatOpenShift(s, 'first_half'),
      ).length,
      second_half: blockScopedSeats.filter((s) =>
        matchesSeatOpenShift(s, 'second_half'),
      ).length,
      full: blockScopedSeats.filter((s) => matchesSeatOpenShift(s, 'full'))
        .length,
    }),
    [blockScopedSeats],
  );

  const seatTableColumns = useMemo<DataTableColumn<Seat>[]>(
    () => [
      {
        key: 'seat_identifier',
        header: 'Cubicle',
        sortable: true,
        sortAccessor: (seat) => getCubicleNumber(seat.seat_identifier),
        cellClassName: 'font-bold',
        render: (seat) => seat.seat_identifier,
      },
      {
        key: 'is_operational',
        header: 'Status',
        sortable: true,
        sortAccessor: (seat) => getSeatScheduleStatus(seat),
        render: (seat) => {
          const statusKey = getSeatScheduleStatus(seat);
          const labelMap: Record<SeatStatusKey, string> = {
            unbooked: 'Unbooked',
            half_open: 'Half Open',
            full: 'Full',
            offline: 'Offline',
          };
          const dotMap: Record<SeatStatusKey, string> = {
            unbooked: 'bg-emerald-500',
            half_open: 'bg-sky-500',
            full: 'bg-rose-500',
            offline: 'bg-amber-500',
          };
          return (
            <Badge variant="outline" className="gap-1.5 text-xs font-medium">
              <span className={`size-2 rounded-full ${dotMap[statusKey]}`} />
              {labelMap[statusKey]}
            </Badge>
          );
        },
      },
      {
        key: 'allocations',
        header: 'Occupants',
        sortable: true,
        sortAccessor: (seat) => seat.allocations.length,
        cellClassName: 'whitespace-normal',
        render: (seat) =>
          seat.allocations.length > 0 ? (
            <div className="flex flex-col gap-1.5">
              {seat.allocations.map((allocation) => (
                <div
                  key={allocation.id}
                  title={allocation.user_email}
                  className="flex flex-wrap items-center justify-between gap-2 rounded border bg-muted/40 px-2.5 py-1 text-xs"
                >
                  <span className="font-medium text-foreground">
                    {allocation.user_name}
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-[11px]">
                      {shiftLabel(allocation.shift)}
                    </Badge>
                    <span className="text-muted-foreground">
                      {shortDate(allocation.start_date)} –{' '}
                      {shortDate(allocation.end_date)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">
              {seat.is_operational ? 'No bookings' : 'Offline'}
            </span>
          ),
      },
      {
        key: 'actions',
        header: 'Action',
        render: (seat) => (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void setOperational(seat)}
          >
            {seat.is_operational ? 'Set Offline' : 'Set Online'}
          </Button>
        ),
      },
    ],
    [setOperational],
  );

  const normalizedSeatSearch = seatSearch.trim().toLowerCase();
  const visibleSeats = useMemo(
    () =>
      blockScopedSeats
        .filter((seat) => {
          if (!matchesSeatAvailability(seat, seatAvailabilityFilter)) {
            return false;
          }
          if (!matchesSeatOpenShift(seat, seatShiftFilter)) {
            return false;
          }
          return (
            !normalizedSeatSearch ||
            seat.seat_identifier.toLowerCase().includes(normalizedSeatSearch) ||
            seat.allocations.some((allocation) =>
              `${allocation.user_name} ${allocation.user_email}`
                .toLowerCase()
                .includes(normalizedSeatSearch),
            )
          );
        })
        .slice()
        .sort((a, b) => {
          if (seatSort === 'occupied')
            return (
              Number(b.allocations.length > 0) -
                Number(a.allocations.length > 0) ||
              a.seat_identifier.localeCompare(b.seat_identifier, undefined, {
                numeric: true,
              })
            );
          if (seatSort === 'available')
            return (
              Number(a.allocations.length > 0) -
                Number(b.allocations.length > 0) ||
              a.seat_identifier.localeCompare(b.seat_identifier, undefined, {
                numeric: true,
              })
            );
          if (seatSort === 'offline')
            return (
              Number(a.is_operational) - Number(b.is_operational) ||
              a.seat_identifier.localeCompare(b.seat_identifier, undefined, {
                numeric: true,
              })
            );
          return a.seat_identifier.localeCompare(b.seat_identifier, undefined, {
            numeric: true,
          });
        }),
    [
      blockScopedSeats,
      seatAvailabilityFilter,
      seatShiftFilter,
      normalizedSeatSearch,
      seatSort,
    ],
  );

  const activeBookings = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    return bookings.filter(
      (item) => item.payment_status === 'completed' && item.end_date >= todayIso,
    );
  }, [bookings]);

  const statusText: Record<SeatStatusKey, string> = {
    unbooked: 'Unbooked',
    half_open: 'Half Open',
    full: 'Full',
    offline: 'Offline',
  };
  const dotColor: Record<SeatStatusKey, string> = {
    unbooked: 'bg-emerald-500',
    half_open: 'bg-sky-500',
    full: 'bg-rose-500',
    offline: 'bg-amber-500',
  };
  const cardSurface: Record<SeatStatusKey, string> = {
    unbooked:
      'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/15',
    half_open:
      'border-sky-200 bg-sky-50/50 dark:border-sky-900/60 dark:bg-sky-950/15',
    full: 'border-border bg-card',
    offline:
      'border-amber-300 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/20',
  };

  return (
    <div className="space-y-6">
      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle>Manage Cubicle Capacity</CardTitle>
            <CardDescription>
              Scale library cubicles dynamically between 1 and 500. Currently
              configured for{' '}
              <strong className="text-foreground">{seats.length}</strong>{' '}
              cubicles.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              onSubmit={handleUpdateCapacity}
              className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end"
            >
              <label className="space-y-1.5 text-sm font-medium">
                Target cubicle count
                <Input
                  type="number"
                  min={1}
                  max={500}
                  value={capacityInput}
                  onChange={(event) => setCapacityInput(event.target.value)}
                  className="min-h-10 w-full sm:w-36"
                />
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {([-10, -1, 1, 10] as const).map((delta) => (
                  <Button
                    key={delta}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => adjustCapacity(delta)}
                    className="min-h-10 flex-1 sm:flex-initial"
                  >
                    {delta > 0 ? `+${delta}` : delta}
                  </Button>
                ))}
              </div>
              <Button
                type="submit"
                className="min-h-10 w-full sm:w-auto"
                disabled={
                  updatingCapacity ||
                  !capacityInput ||
                  Number.parseInt(capacityInput, 10) === seats.length
                }
              >
                {updatingCapacity ? 'Updating…' : 'Update Capacity'}
              </Button>
            </form>
            {capacityWarning && (
              <div
                role="alert"
                className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100"
              >
                {capacityWarning}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Cubicles &amp; Operations</CardTitle>
            <CardDescription>
              Inspect date occupancy, filter by availability or open shift, and
              toggle operational status.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              void Promise.all([loadBookings(), loadSeatAssignments()])
            }
            disabled={loadingSeats}
            className="min-h-10 w-full sm:w-auto"
          >
            {loadingSeats ? 'Refreshing…' : 'Refresh'}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Toolbar Row 1 */}
          <div className="grid gap-3 md:grid-cols-[180px_1fr_200px_auto] md:items-end">
            <label className="space-y-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Date
              <Input
                type="date"
                value={seatDate}
                onChange={(event) => setSeatDate(event.target.value)}
                className="min-h-10"
              />
            </label>
            <label className="space-y-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Search
              <Input
                value={seatSearch}
                onChange={(event) => setSeatSearch(event.target.value)}
                placeholder="Cubicle ID, student name or email…"
                className="min-h-10"
              />
            </label>
            <label className="space-y-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Sort
              <select
                value={seatSort}
                onChange={(event) => setSeatSort(event.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-normal text-foreground"
              >
                <option value="number">
                  Cubicle Order (C1–C{Math.max(seats.length, 1)})
                </option>
                <option value="occupied">Occupied First</option>
                <option value="available">Available First</option>
                <option value="offline">Offline First</option>
              </select>
            </label>
            <div
              role="group"
              aria-label="Cubicle view mode"
              className="inline-flex h-10 w-full shrink-0 items-center rounded-lg border bg-muted/40 p-1 md:w-auto"
            >
              <Button
                type="button"
                size="sm"
                variant={seatViewMode === 'grid' ? 'default' : 'ghost'}
                className="h-8 flex-1 px-3 text-xs md:flex-initial"
                onClick={() => setSeatViewMode('grid')}
              >
                Compact Grid
              </Button>
              <Button
                type="button"
                size="sm"
                variant={seatViewMode === 'table' ? 'default' : 'ghost'}
                className="h-8 flex-1 px-3 text-xs md:flex-initial"
                onClick={() => setSeatViewMode('table')}
              >
                Table View
              </Button>
            </div>
          </div>

          {/* Toolbar Row 2 */}
          <div className="space-y-2.5 rounded-xl border bg-muted/25 p-3">
            {seats.length > 30 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs font-semibold text-muted-foreground">
                  Range:
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant={!activeSeatRangeBlock ? 'default' : 'outline'}
                  className="h-7 px-2.5 text-xs"
                  onClick={() => setSeatRangeFilter('all')}
                >
                  All ({seats.length})
                </Button>
                {seatRangeBlocks.map((block) => (
                  <Button
                    key={block.id}
                    type="button"
                    size="sm"
                    variant={
                      activeSeatRangeBlock?.id === block.id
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
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-semibold text-muted-foreground">
                Status:
              </span>
              {(
                [
                  ['all', 'All'],
                  ['available', 'Available'],
                  ['unbooked', 'Unbooked'],
                  ['booked', 'Booked'],
                  ['offline', 'Offline'],
                ] as const
              ).map(([id, label]) => (
                <Button
                  key={id}
                  type="button"
                  size="sm"
                  variant={seatAvailabilityFilter === id ? 'default' : 'outline'}
                  className="h-7 px-2.5 text-xs"
                  onClick={() => setSeatAvailabilityFilter(id)}
                >
                  {label} ({seatAvailabilityCounts[id]})
                </Button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-semibold text-muted-foreground">
                Open Shift:
              </span>
              {(
                [
                  ['any', 'Any Shift'],
                  ['first_half', '1st Half Free'],
                  ['second_half', '2nd Half Free'],
                  ['full', 'Full Day Free'],
                ] as const
              ).map(([id, label]) => (
                <Button
                  key={id}
                  type="button"
                  size="sm"
                  variant={seatShiftFilter === id ? 'default' : 'outline'}
                  className="h-7 px-2.5 text-xs"
                  onClick={() => setSeatShiftFilter(id)}
                >
                  {label} ({seatShiftCounts[id]})
                </Button>
              ))}
            </div>
          </div>

          {seatViewMode === 'table' ? (
            <DataTable
              data={visibleSeats}
              columns={seatTableColumns}
              getRowKey={(seat) => seat.id}
              loading={loadingSeats}
              loadingText="Loading cubicle assignments…"
              emptyText="No cubicles match the current filters."
              defaultPageSize={25}
              maxHeightClassName="max-h-[480px]"
              renderMobileCard={(seat) => {
                const statusKey = getSeatScheduleStatus(seat);
                return (
                  <article
                    className={`rounded-lg border p-3 ${cardSurface[statusKey]}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`size-2.5 shrink-0 rounded-full ${dotColor[statusKey]}`}
                        />
                        <h3 className="text-sm font-bold">
                          {seat.seat_identifier}
                        </h3>
                        <Badge
                          variant="outline"
                          className="h-5 px-2 text-[11px] font-medium"
                        >
                          {statusText[statusKey]}
                        </Badge>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="min-h-9 px-2.5 text-xs"
                        onClick={() => void setOperational(seat)}
                      >
                        {seat.is_operational ? 'Set Offline' : 'Set Online'}
                      </Button>
                    </div>
                    {seat.allocations.length > 0 && (
                      <div className="mt-2.5 space-y-1.5 border-t pt-2.5">
                        {seat.allocations.map((allocation) => (
                          <div
                            key={allocation.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-background/90 px-2.5 py-2 text-xs"
                          >
                            <span className="font-semibold text-foreground break-words">
                              {allocation.user_name}
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge
                                variant="secondary"
                                className="px-2 py-0 text-[11px]"
                              >
                                {shiftLabel(allocation.shift)}
                              </Badge>
                              <span className="whitespace-nowrap text-muted-foreground">
                                {shortDate(allocation.start_date)} –{' '}
                                {shortDate(allocation.end_date)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                );
              }}
            />
          ) : loadingSeats ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Loading cubicle assignments…
            </p>
          ) : (
            <div className="max-h-[480px] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {visibleSeats.map((seat) => {
                  const statusKey = getSeatScheduleStatus(seat);
                  return (
                    <article
                      key={seat.id}
                      className={`rounded-lg border p-3 ${cardSurface[statusKey]}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`size-2.5 shrink-0 rounded-full ${dotColor[statusKey]}`}
                          />
                          <h3 className="text-sm font-bold">
                            {seat.seat_identifier}
                          </h3>
                          <Badge
                            variant="outline"
                            className="h-5 px-2 text-[11px] font-medium"
                          >
                            {statusText[statusKey]}
                          </Badge>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-8 px-2.5 text-xs"
                          onClick={() => void setOperational(seat)}
                        >
                          {seat.is_operational ? 'Set Offline' : 'Set Online'}
                        </Button>
                      </div>
                      {seat.allocations.length > 0 && (
                        <div className="mt-2.5 space-y-1.5 border-t pt-2.5">
                          {seat.allocations.map((allocation) => (
                            <div
                              key={allocation.id}
                              title={allocation.user_email}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-background/90 px-2.5 py-2 text-xs"
                            >
                              <span className="font-semibold text-foreground break-words">
                                {allocation.user_name}
                              </span>
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge
                                  variant="secondary"
                                  className="px-2 py-0 text-[11px]"
                                >
                                  {shiftLabel(allocation.shift)}
                                </Badge>
                                <span className="whitespace-nowrap text-muted-foreground">
                                  {shortDate(allocation.start_date)} –{' '}
                                  {shortDate(allocation.end_date)}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
                {!visibleSeats.length && (
                  <p className="col-span-full py-8 text-center text-sm text-muted-foreground">
                    No cubicles match the current filters.
                  </p>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reassign a subscription</CardTitle>
          <CardDescription>
            Only future allocations are moved. The destination must be
            operational and conflict-free.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...reassignmentForm}>
            <form
              onSubmit={submitReassignment}
              className="grid gap-4 md:grid-cols-[2fr_1fr_auto]"
            >
              <FormField
                control={reassignmentForm.control}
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
                        <option value="">
                          Select student / seat / plan
                        </option>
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
                control={reassignmentForm.control}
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
                        {seats
                          .filter((s) => s.is_operational)
                          .map((s) => (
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
                disabled={reassignmentForm.formState.isSubmitting}
              >
                Reassign
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
