'use client';

import { useCallback, useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Loader2, LogIn, LogOut, RefreshCw } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import { errorMessage, localDateInput } from '../_components/admin-types';

function formatTime(value: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : format(d, 'h:mm a');
}

export default function AdminAttendancePage() {
  const [date, setDate] = useState(localDateInput);
  const [logs, setLogs] = useState<AttendanceLogDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [userIdInput, setUserIdInput] = useState('');
  const [acting, setActing] = useState(false);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await attendanceApi.listAll(date);
      setLogs(res.attendance);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  const handleDeskAction = async (
    action: 'in' | 'out',
    explicitUserId?: number,
  ) => {
    const uid = explicitUserId ?? Number.parseInt(userIdInput, 10);
    if (!Number.isSafeInteger(uid) || uid < 1) {
      toast.error('Enter a valid student user ID.');
      return;
    }
    setActing(true);
    try {
      if (action === 'in') {
        await attendanceApi.checkIn(uid);
        toast.success(`Student #${uid} checked in.`);
      } else {
        await attendanceApi.checkOut(uid);
        toast.success(`Student #${uid} checked out.`);
      }
      if (!explicitUserId) setUserIdInput('');
      await loadLogs();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setActing(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Desk Check-In / Check-Out</CardTitle>
          <CardDescription>
            Record attendance on behalf of a student by user ID.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <label
              htmlFor="desk-student-id"
              className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Student User ID
            </label>
            <Input
              id="desk-student-id"
              type="number"
              min={1}
              value={userIdInput}
              onChange={(e) => setUserIdInput(e.target.value)}
              placeholder="e.g. 12"
              className="min-h-10 sm:w-40"
            />
          </div>
          <Button
            type="button"
            disabled={acting}
            onClick={() => void handleDeskAction('in')}
            className="min-h-10 gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
          >
            <LogIn className="h-4 w-4" />
            <span>Check In</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={acting}
            onClick={() => void handleDeskAction('out')}
            className="min-h-10 gap-2"
          >
            <LogOut className="h-4 w-4" />
            <span>Check Out</span>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Attendance Logs</CardTitle>
            <CardDescription>
              Daily student check-in and check-out history
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="date"
              aria-label="Filter attendance date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="min-h-10 w-auto"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void loadLogs()}
              disabled={loading}
              className="min-h-10 gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Loading logs…</span>
            </div>
          ) : logs.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No check-ins recorded for {date}.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-4">Student</th>
                    <th className="py-2 pr-4">Seat</th>
                    <th className="py-2 pr-4">Check In</th>
                    <th className="py-2 pr-4">Check Out</th>
                    <th className="py-2 pr-4">Method</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 pr-4 font-medium">
                        {log.user_name ?? `User #${log.user_id}`}
                      </td>
                      <td className="py-2.5 pr-4">#{log.seat_id}</td>
                      <td className="py-2.5 pr-4">
                        {formatTime(log.check_in_at)}
                      </td>
                      <td className="py-2.5 pr-4">
                        {log.check_out_at ? (
                          formatTime(log.check_out_at)
                        ) : (
                          <Badge variant="secondary" className="text-[11px]">
                            Open
                          </Badge>
                        )}
                      </td>
                      <td className="py-2.5 pr-4 text-xs text-muted-foreground">
                        {log.method === 'staff_desk' ? 'Desk' : 'Self'}
                      </td>
                      <td className="py-2.5">
                        {!log.check_out_at && log.user_id && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={acting}
                            onClick={() =>
                              void handleDeskAction('out', log.user_id)
                            }
                          >
                            Check Out
                          </Button>
                        )}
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
