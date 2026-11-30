'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-hot-toast';
import { api } from '@/lib/api';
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
  type Payout,
  dateLabel,
  errorMessage,
  money,
} from '../_components/admin-types';
import { useAdminPortal } from '../_components/AdminPortalContext';

export default function AdminPayoutsPage() {
  const { refreshSidebarCounts } = useAdminPortal();
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(false);

  const loadPayouts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ payouts: Payout[] }>('/wallet/payouts');
      setPayouts(res.payouts);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPayouts();
  }, [loadPayouts]);

  const payoutStatus = useCallback(
    async (payout: Payout, status: 'completed' | 'rejected') => {
      try {
        await api.patch(`/wallet/payouts/${payout.id}`, { status });
        toast.success(
          status === 'completed'
            ? 'Payout marked paid.'
            : 'Payout rejected and credited back.',
        );
        await Promise.all([loadPayouts(), refreshSidebarCounts()]);
      } catch (error) {
        toast.error(errorMessage(error));
      }
    },
    [loadPayouts, refreshSidebarCounts],
  );

  const pendingPayouts = useMemo(
    () => payouts.filter((p) => p.status === 'pending_payout'),
    [payouts],
  );

  const payoutColumns = useMemo<DataTableColumn<Payout>[]>(
    () => [
      {
        key: 'user_name',
        header: 'Student',
        sortable: true,
        sortAccessor: (p) => p.user_name || '',
        render: (p) => (
          <div>
            <div>{p.user_name}</div>
            <div className="text-xs text-muted-foreground">{p.user_email}</div>
          </div>
        ),
      },
      {
        key: 'amount',
        header: 'Amount',
        sortable: true,
        sortAccessor: (p) => Number(p.amount || 0),
        render: (p) => money(p.amount),
      },
      {
        key: 'created_at',
        header: 'Requested',
        sortable: true,
        sortAccessor: (p) => (p.created_at ? new Date(p.created_at) : null),
        render: (p) => dateLabel(p.created_at),
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (p) => (
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => void payoutStatus(p, 'completed')}
            >
              Mark paid
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => void payoutStatus(p, 'rejected')}
            >
              Reject
            </Button>
          </div>
        ),
      },
    ],
    [payoutStatus],
  );

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Pending refund payouts</CardTitle>
          <CardDescription>
            Approve a cash/UPI payout or reject it to restore wallet credit.
          </CardDescription>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            void Promise.all([loadPayouts(), refreshSidebarCounts()])
          }
          disabled={loading}
          className="min-h-10 w-full sm:w-auto"
        >
          {loading ? 'Refreshing…' : 'Refresh'}
        </Button>
      </CardHeader>
      <CardContent>
        <DataTable
          data={pendingPayouts}
          columns={payoutColumns}
          getRowKey={(p) => p.id}
          loading={loading}
          loadingText="Loading pending payouts…"
          defaultPageSize={10}
          maxHeightClassName="max-h-[460px]"
          emptyText="No pending payouts."
          renderMobileCard={(p) => (
            <article className="space-y-3 rounded-lg border bg-card p-3.5 text-sm shadow-2xs">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{p.user_name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {p.user_email}
                  </p>
                </div>
                <span className="shrink-0 text-base font-bold">
                  {money(p.amount)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Requested {dateLabel(p.created_at)}
              </p>
              <div className="grid grid-cols-2 gap-2 border-t pt-2.5">
                <Button
                  size="sm"
                  onClick={() => void payoutStatus(p, 'completed')}
                  className="min-h-10"
                >
                  Mark paid
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void payoutStatus(p, 'rejected')}
                  className="min-h-10"
                >
                  Reject
                </Button>
              </div>
            </article>
          )}
        />
      </CardContent>
    </Card>
  );
}
