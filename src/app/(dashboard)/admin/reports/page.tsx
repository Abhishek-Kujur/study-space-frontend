'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, Loader2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { reportsApi } from '@/lib/endpoints';
import { BookingHelper } from '@/lib/BookingHelper';
import type { ReportsSummaryDto } from '@/types/api';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { errorMessage, localDateInput } from '../_components/admin-types';

function monthStartInput(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
}

export default function AdminReportsPage() {
  const [startDate, setStartDate] = useState(monthStartInput);
  const [endDate, setEndDate] = useState(localDateInput);
  const [summary, setSummary] = useState<ReportsSummaryDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    try {
      const data = await reportsApi.getSummary(startDate, endDate);
      setSummary(data);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const handleDownloadCsv = async () => {
    setDownloading(true);
    try {
      const csv = await reportsApi.downloadCsv(startDate, endDate);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `studyspace-report-${startDate}-to-${endDate}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success('CSV report downloaded.');
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <CardTitle>Summary Reports &amp; Exports</CardTitle>
            <CardDescription>
              Revenue, occupancy, refund payouts, and attendance metrics for any
              date range.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <div className="space-y-1">
              <label
                htmlFor="report-start"
                className="block text-[11px] font-semibold uppercase text-muted-foreground"
              >
                Start Date
              </label>
              <Input
                id="report-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="min-h-10 w-auto"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="report-end"
                className="block text-[11px] font-semibold uppercase text-muted-foreground"
              >
                End Date
              </label>
              <Input
                id="report-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="min-h-10 w-auto"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={() => void loadSummary()}
              className="min-h-10 gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>
            <Button
              type="button"
              disabled={downloading || loading}
              onClick={() => void handleDownloadCsv()}
              className="min-h-10 gap-2 bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {downloading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              <span>Download CSV</span>
            </Button>
          </div>
        </CardHeader>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border bg-card py-16 text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Generating report…</span>
        </div>
      ) : summary ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Revenue</CardDescription>
                <CardTitle className="text-2xl text-indigo-600 dark:text-indigo-400">
                  {BookingHelper.formatINR(summary.revenue.total_revenue)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {summary.revenue.paid_bookings} paid bookings ·{' '}
                {summary.revenue.unique_students} unique students
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Occupancy</CardDescription>
                <CardTitle className="text-2xl">
                  {summary.occupancy.occupancy_percent}%
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {summary.occupancy.allocated_slots} slot-days across{' '}
                {summary.occupancy.operational_seats} operational seats
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Attendance Check-Ins</CardDescription>
                <CardTitle className="text-2xl">
                  {summary.attendance.total_check_ins}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Over {summary.period.days}{' '}
                {summary.period.days === 1 ? 'day' : 'days'}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Payouts Completed</CardDescription>
                <CardTitle className="text-2xl">
                  {BookingHelper.formatINR(summary.payouts.completed)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Pending: {BookingHelper.formatINR(summary.payouts.pending_payout)} ·
                Rejected: {BookingHelper.formatINR(summary.payouts.rejected)}
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
