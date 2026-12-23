'use client';

import { useCallback, useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Clock, Loader2, LogIn, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import { attendanceApi } from '@/lib/endpoints';
import type { AttendanceLogDto } from '@/types/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

function formatDateTime(value: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : format(d, 'MMM d, yyyy · h:mm a');
}

export default function StudentAttendancePage() {
  const [logs, setLogs] = useState<AttendanceLogDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const res = await attendanceApi.listMy();
      setLogs(res.attendance);
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { error?: string } } }).response?.data
          ?.error || 'Could not load attendance history.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAttendance();
  }, [loadAttendance]);

  const openSession = logs.find((l) => l.check_out_at === null) ?? null;

  const handleCheckIn = async () => {
    setSubmitting(true);
    try {
      await attendanceApi.checkIn();
      toast.success('Checked in! Have a productive study session.');
      await loadAttendance();
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { error?: string } } }).response?.data
          ?.error || 'Could not check in.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckOut = async () => {
    setSubmitting(true);
    try {
      await attendanceApi.checkOut();
      toast.success('Checked out successfully.');
      await loadAttendance();
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { error?: string } } }).response?.data
          ?.error || 'Could not check out.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5 text-indigo-600" />
              <span>Today&apos;s Check-In</span>
            </CardTitle>
            <CardDescription>
              Check in when you arrive at your reserved cubicle and check out
              when you leave.
            </CardDescription>
          </div>
          {openSession ? (
            <Badge className="w-fit bg-emerald-600 text-white">
              Checked In
            </Badge>
          ) : (
            <Badge variant="outline" className="w-fit">
              Not Checked In
            </Badge>
          )}
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          {openSession ? (
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => void handleCheckOut()}
              className="min-h-10 gap-2"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              <span>Check Out</span>
            </Button>
          ) : (
            <Button
              type="button"
              disabled={submitting || loading}
              onClick={() => void handleCheckIn()}
              className="min-h-10 gap-2 bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              <span>Check In Now</span>
            </Button>
          )}
          {openSession && (
            <span className="text-xs text-muted-foreground">
              Active since {formatDateTime(openSession.check_in_at)}
            </span>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Attendance History</CardTitle>
          <CardDescription>Your recent library check-ins</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading attendance…</span>
            </div>
          ) : logs.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No attendance records yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-4">Check In</th>
                    <th className="py-2 pr-4">Check Out</th>
                    <th className="py-2 pr-4">Seat ID</th>
                    <th className="py-2">Method</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 pr-4">
                        {formatDateTime(log.check_in_at)}
                      </td>
                      <td className="py-2.5 pr-4">
                        {log.check_out_at ? (
                          formatDateTime(log.check_out_at)
                        ) : (
                          <Badge variant="secondary" className="text-[11px]">
                            Open
                          </Badge>
                        )}
                      </td>
                      <td className="py-2.5 pr-4">#{log.seat_id}</td>
                      <td className="py-2.5 text-xs text-muted-foreground">
                        {log.method === 'staff_desk' ? 'Desk' : 'Self'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
