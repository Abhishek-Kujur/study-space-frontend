'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { bookingsApi, paymentsApi } from '@/lib/endpoints';
import { BookingHelper } from '@/lib/BookingHelper';
import type { BookingSummaryDto } from '@/types/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { errorMessage, dateLabel } from '../_components/admin-types';

type PendingRow = BookingSummaryDto & {
  user_name?: string;
  user_email?: string;
};

export default function AdminPaymentsPage() {
  const [rows, setRows] = useState<PendingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);

  const loadPending = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bookingsApi.listAll({
        page: 1,
        limit: 100,
        payment_status: 'pending',
      });
      setRows(res.bookings as PendingRow[]);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPending();
  }, [loadPending]);

  const handleConfirm = async (row: PendingRow) => {
    if (
      !window.confirm(
        `Confirm Cash/UPI payment of ${BookingHelper.formatINR(row.amount_paid)} for booking #${row.id} (${row.user_name ?? 'Student'})?`,
      )
    ) {
      return;
    }
    setConfirmingId(row.id);
    try {
      await paymentsApi.confirmDesk(row.id);
      toast.success(`Booking #${row.id} marked paid.`);
      await loadPending();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setConfirmingId(null);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Pending Booking Payments</CardTitle>
          <CardDescription>
            Confirm Cash or UPI desk payments for pending reservations. All
            confirmations are written to the audit log.
          </CardDescription>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadPending()}
          disabled={loading}
          className="min-h-10 gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </Button>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading pending bookings…</span>
          </div>
        ) : rows.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No pending bookings awaiting desk confirmation.
          </p>
        ) : (
          <div className="space-y-3">
            {rows.map((row) => (
              <div
                key={row.id}
                className="flex flex-col justify-between gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">#{row.id}</span>
                    <span className="font-semibold">
                      {row.user_name ?? 'Student'}
                    </span>
                    {row.user_email && (
                      <span className="text-xs text-muted-foreground">
                        ({row.user_email})
                      </span>
                    )}
                    <Badge variant="outline" className="text-xs">
                      Cubicle {row.seat_identifier}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {BookingHelper.getShiftLabel(row.shift)}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {row.plan_name} · {dateLabel(row.start_date)} –{' '}
                    {dateLabel(row.end_date)}
                  </p>
                  <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                    Due: {BookingHelper.formatINR(row.amount_paid)}
                  </p>
                </div>
                <Button
                  type="button"
                  disabled={confirmingId === row.id}
                  onClick={() => void handleConfirm(row)}
                  className="min-h-10 gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  {confirmingId === row.id ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Confirming…</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Confirm Cash / UPI</span>
                    </>
                  )}
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
