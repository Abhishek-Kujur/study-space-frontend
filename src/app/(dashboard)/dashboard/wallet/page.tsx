'use client';

import { useMemo, useState } from 'react';
import { WalletCards } from 'lucide-react';
import toast from 'react-hot-toast';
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
import { useStudentPortal } from '../_components/StudentPortalContext';
import {
  type WalletTransaction,
  formatINR,
} from '../_components/student-types';

export default function StudentWalletPage() {
  const { creditBalance, walletTransactions, refreshUserData } =
    useStudentPortal();
  const [submittingRefund, setSubmittingRefund] = useState(false);

  const handleRefundRequest = async () => {
    if (creditBalance <= 0) return;
    const amount = Number(creditBalance.toFixed(2));
    if (
      !window.confirm(
        `Request a cash/UPI refund of ${formatINR(amount)}? This will move the credit into a pending payout.`,
      )
    )
      return;
    setSubmittingRefund(true);
    try {
      await api.post('/wallet/redeem', { amount });
      toast.success(
        'Refund request submitted. Staff will process the payout.',
      );
      await refreshUserData();
    } catch (error: unknown) {
      const apiErr = (
        error as {
          response?: { data?: { message?: string; error?: string } };
        }
      ).response?.data;
      toast.error(
        apiErr?.message || apiErr?.error || 'Could not request a refund.',
      );
    } finally {
      setSubmittingRefund(false);
    }
  };

  const walletTxColumns = useMemo<DataTableColumn<WalletTransaction>[]>(
    () => [
      {
        key: 'type',
        header: 'Type',
        sortable: true,
        sortAccessor: (tx) => tx.type,
        cellClassName: 'font-medium capitalize',
        render: (tx) => tx.type.replace('_', ' '),
      },
      {
        key: 'description',
        header: 'Details',
        sortable: true,
        sortAccessor: (tx) => tx.description || tx.status,
        cellClassName: 'max-w-xs whitespace-normal text-xs text-muted-foreground',
        render: (tx) => tx.description || tx.status,
      },
      {
        key: 'status',
        header: 'Status',
        sortable: true,
        sortAccessor: (tx) => tx.status,
        cellClassName: 'capitalize text-xs',
        render: (tx) => tx.status.replace('_', ' '),
      },
      {
        key: 'amount',
        header: 'Amount',
        sortable: true,
        sortAccessor: (tx) => Number(tx.amount || 0),
        cellClassName: 'font-semibold',
        render: (tx) => formatINR(tx.amount),
      },
    ],
    [],
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <WalletCards className="h-5 w-5 text-primary" />
          <span>Wallet &amp; Refunds</span>
        </CardTitle>
        <CardDescription>
          Available credit from library closures and recent wallet activity.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-xl border bg-muted/50 p-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Available credit balance
            </p>
            <p className="text-3xl font-extrabold text-foreground">
              {formatINR(creditBalance)}
            </p>
          </div>
          {creditBalance > 0 && (
            <Button
              type="button"
              variant="outline"
              disabled={submittingRefund}
              onClick={() => void handleRefundRequest()}
              className="min-h-10 w-full sm:w-auto"
            >
              {submittingRefund
                ? 'Submitting…'
                : 'Request Refund / Cash Out'}
            </Button>
          )}
        </div>

        <div>
          <h2 className="mb-3 text-sm font-semibold">Wallet ledger</h2>
          <DataTable
            data={walletTransactions}
            columns={walletTxColumns}
            getRowKey={(transaction) => transaction.id}
            defaultPageSize={10}
            maxHeightClassName="max-h-[420px]"
            emptyText="No wallet transactions to show."
            renderMobileCard={(tx) => (
              <article className="space-y-2 rounded-lg border bg-card p-3.5 text-sm shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold capitalize">
                    {tx.type.replace('_', ' ')}
                  </span>
                  <span className="font-bold">{formatINR(tx.amount)}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {tx.description || tx.status}
                </p>
                <div>
                  <Badge variant="outline" className="text-[10px] capitalize">
                    {tx.status.replace('_', ' ')}
                  </Badge>
                </div>
              </article>
            )}
          />
        </div>
      </CardContent>
    </Card>
  );
}
