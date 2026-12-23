'use client';

import { useMemo } from 'react';
import { BookingHelper } from '@/lib/BookingHelper';
import { CubicleHelper } from '@/lib/CubicleHelper';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { Input } from '@/components/ui/input';
import {
  type Seat,
  type SeatAvailabilityFilter,
  type SeatShiftFilter,
  getSeatScheduleStatus,
  shortDate,
} from '../../_components/admin-types';
import { CubicleCard, DOT_COLOR, STATUS_TEXT } from './CubicleCard';

interface RangeBlock {
  id: string;
  label: string;
  start: number;
  end: number;
}

interface CubicleFloorGridProps {
  totalSeats: number;
  seatDate: string;
  seatSearch: string;
  seatSort: string;
  seatViewMode: 'grid' | 'table';
  seatRangeBlocks: RangeBlock[];
  activeSeatRangeBlock: RangeBlock | null;
  seatAvailabilityFilter: SeatAvailabilityFilter;
  seatAvailabilityCounts: Record<SeatAvailabilityFilter, number>;
  seatShiftFilter: SeatShiftFilter;
  seatShiftCounts: Record<SeatShiftFilter, number>;
  visibleSeats: Seat[];
  loadingSeats: boolean;
  onRefresh: () => void;
  onDateChange: (value: string) => void;
  onSearchChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onViewModeChange: (mode: 'grid' | 'table') => void;
  onRangeChange: (id: string) => void;
  onAvailabilityFilterChange: (filter: SeatAvailabilityFilter) => void;
  onShiftFilterChange: (filter: SeatShiftFilter) => void;
  onToggleOperational: (seat: Seat) => void;
}

export function CubicleFloorGrid({
  totalSeats,
  seatDate,
  seatSearch,
  seatSort,
  seatViewMode,
  seatRangeBlocks,
  activeSeatRangeBlock,
  seatAvailabilityFilter,
  seatAvailabilityCounts,
  seatShiftFilter,
  seatShiftCounts,
  visibleSeats,
  loadingSeats,
  onRefresh,
  onDateChange,
  onSearchChange,
  onSortChange,
  onViewModeChange,
  onRangeChange,
  onAvailabilityFilterChange,
  onShiftFilterChange,
  onToggleOperational,
}: CubicleFloorGridProps) {
  const columns = useMemo<DataTableColumn<Seat>[]>(
    () => [
      {
        key: 'seat_identifier',
        header: 'Cubicle',
        sortable: true,
        sortAccessor: (seat) => CubicleHelper.parseNumber(seat.seat_identifier),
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
          return (
            <Badge variant="outline" className="gap-1.5 text-xs font-medium">
              <span className={`size-2 rounded-full ${DOT_COLOR[statusKey]}`} />
              {STATUS_TEXT[statusKey]}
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
                      {BookingHelper.getShiftLabel(allocation.shift)}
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
            onClick={() => onToggleOperational(seat)}
          >
            {seat.is_operational ? 'Set Offline' : 'Set Online'}
          </Button>
        ),
      },
    ],
    [onToggleOperational],
  );

  return (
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
          onClick={onRefresh}
          disabled={loadingSeats}
          className="min-h-10 w-full sm:w-auto"
        >
          {loadingSeats ? 'Refreshing…' : 'Refresh'}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-[180px_1fr_200px_auto] md:items-end">
          <label className="space-y-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Date
            <Input
              type="date"
              value={seatDate}
              onChange={(event) => onDateChange(event.target.value)}
              className="min-h-10"
            />
          </label>
          <label className="space-y-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Search
            <Input
              value={seatSearch}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Cubicle ID, student name or email…"
              className="min-h-10"
            />
          </label>
          <label className="space-y-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Sort
            <select
              value={seatSort}
              onChange={(event) => onSortChange(event.target.value)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-normal text-foreground"
            >
              <option value="number">
                Cubicle Order (C1–C{Math.max(totalSeats, 1)})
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
              onClick={() => onViewModeChange('grid')}
            >
              Compact Grid
            </Button>
            <Button
              type="button"
              size="sm"
              variant={seatViewMode === 'table' ? 'default' : 'ghost'}
              className="h-8 flex-1 px-3 text-xs md:flex-initial"
              onClick={() => onViewModeChange('table')}
            >
              Table View
            </Button>
          </div>
        </div>

        <div className="space-y-2.5 rounded-xl border bg-muted/25 p-3">
          {totalSeats > 30 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-semibold text-muted-foreground">
                Range:
              </span>
              <Button
                type="button"
                size="sm"
                variant={!activeSeatRangeBlock ? 'default' : 'outline'}
                className="h-7 px-2.5 text-xs"
                onClick={() => onRangeChange('all')}
              >
                All ({totalSeats})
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
                  onClick={() => onRangeChange(block.id)}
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
                onClick={() => onAvailabilityFilterChange(id)}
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
                onClick={() => onShiftFilterChange(id)}
              >
                {label} ({seatShiftCounts[id]})
              </Button>
            ))}
          </div>
        </div>

        {seatViewMode === 'table' ? (
          <DataTable
            data={visibleSeats}
            columns={columns}
            getRowKey={(seat) => seat.id}
            loading={loadingSeats}
            loadingText="Loading cubicle assignments…"
            emptyText="No cubicles match the current filters."
            defaultPageSize={25}
            maxHeightClassName="max-h-[480px]"
            renderMobileCard={(seat) => (
              <CubicleCard
                seat={seat}
                onToggleOperational={onToggleOperational}
              />
            )}
          />
        ) : loadingSeats ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Loading cubicle assignments…
          </p>
        ) : (
          <div className="max-h-[480px] overflow-y-auto pr-1">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {visibleSeats.map((seat) => (
                <CubicleCard
                  key={seat.id}
                  seat={seat}
                  compact
                  onToggleOperational={onToggleOperational}
                />
              ))}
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
  );
}
