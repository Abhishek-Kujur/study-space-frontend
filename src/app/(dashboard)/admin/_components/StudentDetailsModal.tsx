'use client';

import { useMemo } from 'react';
import { X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DataTable,
  type DataTableColumn,
} from '@/components/ui/data-table';
import {
  type BookingHistory,
  type Person,
  dateLabel,
  getCubicleNumber,
  money,
} from './admin-types';

export function StudentDetailsModal({
  student,
  history,
  loadingHistory,
  onClose,
}: {
  student: Person | null;
  history: BookingHistory[];
  loadingHistory?: boolean;
  onClose: () => void;
}) {
  const studentHistoryColumns = useMemo<DataTableColumn<BookingHistory>[]>(
    () => [
      {
        key: 'plan_name',
        header: 'Plan',
        sortable: true,
        sortAccessor: (entry) => entry.plan_name,
        render: (entry) => entry.plan_name,
      },
      {
        key: 'seat_identifier',
        header: 'Cubicle',
        sortable: true,
        sortAccessor: (entry) => getCubicleNumber(entry.seat_identifier),
        render: (entry) => entry.seat_identifier,
      },
      {
        key: 'shift',
        header: 'Shift',
        sortable: true,
        sortAccessor: (entry) => entry.shift,
        cellClassName: 'capitalize',
        render: (entry) => entry.shift.replace('_', ' '),
      },
      {
        key: 'start_date',
        header: 'Dates',
        sortable: true,
        sortAccessor: (entry) => entry.start_date,
        render: (entry) =>
          `${dateLabel(entry.start_date)} – ${dateLabel(entry.end_date)}`,
      },
      {
        key: 'amount_paid',
        header: 'Paid',
        sortable: true,
        sortAccessor: (entry) => Number(entry.amount_paid || 0),
        render: (entry) => money(entry.amount_paid),
      },
    ],
    [],
  );

  if (!student) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-detail-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border bg-background shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b p-5">
          <div className="min-w-0">
            <h2
              id="student-detail-title"
              className="truncate text-xl font-semibold"
            >
              {student.name}
            </h2>
            <p className="truncate text-sm text-muted-foreground">
              {student.email}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="min-h-9 shrink-0 gap-1"
          >
            <X className="h-4 w-4" />
            <span>Close</span>
          </Button>
        </div>
        <div className="space-y-4 p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground">Registered</p>
              <p className="font-medium">{dateLabel(student.created_at)}</p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground">Wallet credit</p>
              <p className="font-medium">{money(student.credit_balance)}</p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-xs text-muted-foreground">Account status</p>
              <p className="font-medium capitalize">{student.status}</p>
            </div>
          </div>
          <h3 className="font-semibold">Subscription history</h3>
          <DataTable
            data={history}
            columns={studentHistoryColumns}
            getRowKey={(entry) => entry.id}
            loading={loadingHistory}
            loadingText="Loading subscription history…"
            defaultPageSize={10}
            maxHeightClassName="max-h-[340px]"
            emptyText="No subscription history."
            renderMobileCard={(entry) => (
              <div className="space-y-1.5 rounded-lg border bg-card p-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{entry.plan_name}</span>
                  <Badge variant="outline">{entry.seat_identifier}</Badge>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="capitalize">
                    {entry.shift.replace('_', ' ')}
                  </span>
                  <span>
                    {dateLabel(entry.start_date)} – {dateLabel(entry.end_date)}
                  </span>
                </div>
                <div className="text-xs font-semibold text-foreground">
                  Paid: {money(entry.amount_paid)}
                </div>
              </div>
            )}
          />
        </div>
      </section>
    </div>
  );
}
