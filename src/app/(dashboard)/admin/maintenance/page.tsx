'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-hot-toast';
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
import {
  type Maintenance,
  dateLabel,
  errorMessage,
  getCubicleNumber,
} from '../_components/admin-types';
import { useAdminPortal } from '../_components/AdminPortalContext';

export default function AdminMaintenancePage() {
  const { refreshSidebarCounts } = useAdminPortal();
  const [maintenance, setMaintenance] = useState<Maintenance[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'resolved'>(
    'all',
  );
  const [loading, setLoading] = useState(false);

  const loadMaintenance = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ maintenance_requests: Maintenance[] }>(
        '/maintenance',
        statusFilter !== 'all' ? { params: { status: statusFilter } } : undefined,
      );
      setMaintenance(res.maintenance_requests);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadMaintenance();
  }, [loadMaintenance]);

  const resolveMaintenance = useCallback(
    async (item: Maintenance) => {
      try {
        await api.patch(`/maintenance/${item.id}/resolve`);
        toast.success('Issue resolved.');
        await Promise.all([loadMaintenance(), refreshSidebarCounts()]);
      } catch (error) {
        toast.error(errorMessage(error));
      }
    },
    [loadMaintenance, refreshSidebarCounts],
  );

  const maintenanceColumns = useMemo<DataTableColumn<Maintenance>[]>(
    () => [
      {
        key: 'seat_identifier',
        header: 'Cubicle',
        sortable: true,
        sortAccessor: (item) => getCubicleNumber(item.seat_identifier),
        cellClassName: 'font-semibold',
        render: (item) => item.seat_identifier,
      },
      {
        key: 'user_name',
        header: 'Reported By',
        sortable: true,
        sortAccessor: (item) => item.user_name,
        render: (item) => item.user_name,
      },
      {
        key: 'issue_description',
        header: 'Issue',
        sortable: true,
        sortAccessor: (item) => item.issue_description,
        cellClassName: 'max-w-md whitespace-normal text-muted-foreground',
        render: (item) => item.issue_description,
      },
      {
        key: 'status',
        header: 'Status',
        sortable: true,
        sortAccessor: (item) => item.status,
        cellClassName: 'capitalize',
        render: (item) => item.status,
      },
      {
        key: 'created_at',
        header: 'Reported',
        sortable: true,
        sortAccessor: (item) =>
          item.created_at ? new Date(item.created_at) : null,
        render: (item) => dateLabel(item.created_at),
      },
      {
        key: 'actions',
        header: 'Action',
        render: (item) =>
          item.status === 'open' ? (
            <Button size="sm" onClick={() => void resolveMaintenance(item)}>
              Mark resolved
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground">Resolved</span>
          ),
      },
    ],
    [resolveMaintenance],
  );

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Maintenance Requests</CardTitle>
          <CardDescription>
            Review student-reported cubicle issues and mark resolved once fixed.
          </CardDescription>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            void Promise.all([loadMaintenance(), refreshSidebarCounts()])
          }
          disabled={loading}
          className="min-h-10 w-full sm:w-auto"
        >
          {loading ? 'Refreshing…' : 'Refresh'}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(['all', 'open', 'resolved'] as const).map((status) => (
            <Button
              key={status}
              type="button"
              size="sm"
              variant={statusFilter === status ? 'default' : 'outline'}
              onClick={() => setStatusFilter(status)}
              className="min-h-9 capitalize"
            >
              {status}
            </Button>
          ))}
        </div>

        <DataTable
          data={maintenance}
          columns={maintenanceColumns}
          getRowKey={(item) => item.id}
          loading={loading}
          loadingText="Loading maintenance requests…"
          defaultPageSize={10}
          maxHeightClassName="max-h-[460px]"
          emptyText="No maintenance requests."
          renderMobileCard={(item) => (
            <article className="space-y-2.5 rounded-lg border bg-card p-3.5 text-sm shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold">{item.seat_identifier}</span>
                <Badge
                  variant={item.status === 'open' ? 'destructive' : 'secondary'}
                  className="capitalize"
                >
                  {item.status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {item.issue_description}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-xs text-muted-foreground">
                <span>By {item.user_name}</span>
                <span>{dateLabel(item.created_at)}</span>
              </div>
              {item.status === 'open' && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void resolveMaintenance(item)}
                  className="min-h-10 w-full"
                >
                  Mark resolved
                </Button>
              )}
            </article>
          )}
        />
      </CardContent>
    </Card>
  );
}
