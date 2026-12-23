'use client';

import { Armchair, Check, Loader2, RotateCcw, Search, X } from 'lucide-react';
import { BookingHelper } from '@/lib/BookingHelper';
import {
  CubicleHelper,
  type CubicleSortOption,
  type CubicleStatusFilter,
} from '@/lib/CubicleHelper';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { Shift } from '../../_components/student-types';
import type { CubicleCardItem, SeatRangeBlock } from './booking-types';

interface CubiclePickerGridProps {
  totalCubicles: number;
  hasOfflineSeats: boolean;
  seatRangeBlocks: SeatRangeBlock[];
  activeRangeBlock: SeatRangeBlock | null;
  statusFilter: CubicleStatusFilter;
  statusCounts: {
    total: number;
    available: number;
    booked: number;
    offline: number;
  };
  searchQuery: string;
  sortOption: CubicleSortOption;
  allSeatIdentifiers: string[];
  visibleCubicles: CubicleCardItem[];
  loadingSeats: boolean;
  hasActiveFilters: boolean;
  selectedSeatId: number | null;
  shift: Shift;
  onRangeChange: (rangeId: string) => void;
  onStatusFilterChange: (status: CubicleStatusFilter) => void;
  onSearchChange: (value: string) => void;
  onSortChange: (option: CubicleSortOption) => void;
  onResetFilters: () => void;
  onSelectSeat: (seatId: number) => void;
}

export function CubiclePickerGrid({
  totalCubicles,
  hasOfflineSeats,
  seatRangeBlocks,
  activeRangeBlock,
  statusFilter,
  statusCounts,
  searchQuery,
  sortOption,
  allSeatIdentifiers,
  visibleCubicles,
  loadingSeats,
  hasActiveFilters,
  selectedSeatId,
  shift,
  onRangeChange,
  onStatusFilterChange,
  onSearchChange,
  onSortChange,
  onResetFilters,
  onSelectSeat,
}: CubiclePickerGridProps) {
  return (
    <Card className="flex flex-col shadow-sm lg:col-span-8">
      <CardHeader className="space-y-3 pb-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Armchair className="h-5 w-5 text-indigo-600" />
              <span>2. Select an Available Cubicle</span>
            </CardTitle>
            <CardDescription>
              Real-time spatial floor map of {totalCubicles} dedicated study
              desks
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
            {hasOfflineSeats && (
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

        {/* Filter, Sort & Search Toolbar */}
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
                onClick={() => onRangeChange('all')}
              >
                All ({totalCubicles})
              </Button>
              {seatRangeBlocks.map((block) => (
                <Button
                  key={block.id}
                  type="button"
                  size="sm"
                  variant={
                    activeRangeBlock?.id === block.id ? 'default' : 'outline'
                  }
                  className="h-7 px-2.5 text-xs"
                  onClick={() => onRangeChange(block.id)}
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
                  ['all', 'All', statusCounts.total],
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
                  onClick={() => onStatusFilterChange(id)}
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
                  onChange={(event) => onSearchChange(event.target.value)}
                  placeholder="Find ID (e.g. C12)…"
                  aria-label="Search cubicle ID"
                  className="h-9 w-full pr-8 pl-8 text-xs sm:w-40"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear cubicle search"
                    onClick={() => onSearchChange('')}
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
                  onSortChange(event.target.value as CubicleSortOption)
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
            Quiet Study Zone (Desk Cubicles {allSeatIdentifiers[0] ?? 'C1'} –{' '}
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
                onClick={onResetFilters}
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
                const isSelected = Boolean(seat) && selectedSeatId === seat?.id;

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
                      if (seat) onSelectSeat(seat.id);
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
                          : CubicleHelper.getStatusLabel(status)}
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
            for <strong>{BookingHelper.getShiftLabel(shift)}</strong> shift
          </span>
          <span className="italic">Collision detection active</span>
        </div>
      </CardContent>
    </Card>
  );
}
