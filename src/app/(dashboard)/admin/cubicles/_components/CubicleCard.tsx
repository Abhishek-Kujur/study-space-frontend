'use client';

import { BookingHelper } from '@/lib/BookingHelper';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  type Seat,
  type SeatStatusKey,
  getSeatScheduleStatus,
  shortDate,
} from '../../_components/admin-types';

export const STATUS_TEXT: Record<SeatStatusKey, string> = {
  unbooked: 'Unbooked',
  half_open: 'Half Open',
  full: 'Full',
  offline: 'Offline',
};

export const DOT_COLOR: Record<SeatStatusKey, string> = {
  unbooked: 'bg-emerald-500',
  half_open: 'bg-sky-500',
  full: 'bg-rose-500',
  offline: 'bg-amber-500',
};

const CARD_SURFACE: Record<SeatStatusKey, string> = {
  unbooked:
    'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/15',
  half_open:
    'border-sky-200 bg-sky-50/50 dark:border-sky-900/60 dark:bg-sky-950/15',
  full: 'border-border bg-card',
  offline:
    'border-amber-300 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/20',
};

interface CubicleCardProps {
  seat: Seat;
  compact?: boolean;
  onToggleOperational: (seat: Seat) => void;
}

/** Shared card used in both Compact Grid and DataTable mobile layout. */
export function CubicleCard({
  seat,
  compact = false,
  onToggleOperational,
}: CubicleCardProps) {
  const statusKey = getSeatScheduleStatus(seat);

  return (
    <article className={`rounded-lg border p-3 ${CARD_SURFACE[statusKey]}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`size-2.5 shrink-0 rounded-full ${DOT_COLOR[statusKey]}`}
          />
          <h3 className="text-sm font-bold">{seat.seat_identifier}</h3>
          <Badge variant="outline" className="h-5 px-2 text-[11px] font-medium">
            {STATUS_TEXT[statusKey]}
          </Badge>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className={
            compact ? 'h-8 px-2.5 text-xs' : 'min-h-9 px-2.5 text-xs'
          }
          onClick={() => onToggleOperational(seat)}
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
              <span className="break-words font-semibold text-foreground">
                {allocation.user_name}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="px-2 py-0 text-[11px]">
                  {BookingHelper.getShiftLabel(allocation.shift)}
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
}
