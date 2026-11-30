'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  type Closure,
  dateLabel,
  errorMessage,
} from '../_components/admin-types';

export default function AdminClosuresPage() {
  const [closures, setClosures] = useState<Closure[]>([]);
  const [loading, setLoading] = useState(false);

  const closureForm = useForm<{
    start_date: string;
    end_date: string;
    reason: string;
  }>({ defaultValues: { start_date: '', end_date: '', reason: '' } });

  const loadClosures = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ closures: Closure[] }>('/closures');
      setClosures(res.closures);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadClosures();
  }, [loadClosures]);

  const submitClosure = closureForm.handleSubmit(async (values) => {
    try {
      const result = await api.post<{ message?: string }>('/closures', values);
      toast.success(
        result.message ||
          'Closure dates recorded and affected bookings credited.',
      );
      closureForm.reset();
      await loadClosures();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  });

  const closureColumns = useMemo<DataTableColumn<Closure>[]>(
    () => [
      {
        key: 'closure_date',
        header: 'Date',
        sortable: true,
        sortAccessor: (item) => item.closure_date,
        cellClassName: 'font-medium',
        render: (item) => dateLabel(`${item.closure_date}T00:00:00`),
      },
      {
        key: 'reason',
        header: 'Reason',
        sortable: true,
        sortAccessor: (item) => item.reason,
        cellClassName: 'whitespace-normal text-muted-foreground',
        render: (item) => item.reason,
      },
    ],
    [],
  );

  const closureRules = (name: 'start_date' | 'end_date' | 'reason') => ({
    required: `${name === 'reason' ? 'Reason' : name === 'start_date' ? 'Start date' : 'End date'} is required`,
    ...(name === 'end_date'
      ? {
          validate: (value: string) =>
            !closureForm.getValues('start_date') ||
            value >= closureForm.getValues('start_date') ||
            'End date must be on or after start date',
        }
      : {}),
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Schedule library closure</CardTitle>
          <CardDescription>
            Closed dates block booking and automatically credit students for
            removed allocations.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
            Bookings that overlap this range are cancelled for the affected
            dates and credited to student wallets at the daily full-day rate
            (half rate for half shifts).
          </div>
          <Form {...closureForm}>
            <form onSubmit={submitClosure} className="space-y-4">
              {(['start_date', 'end_date', 'reason'] as const).map((name) => (
                <FormField
                  key={name}
                  control={closureForm.control}
                  name={name}
                  rules={closureRules(name)}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {name === 'reason'
                          ? 'Reason'
                          : name === 'start_date'
                            ? 'Start date'
                            : 'End date'}
                      </FormLabel>
                      <FormControl>
                        {name === 'reason' ? (
                          <Input
                            {...field}
                            placeholder="Public holiday"
                            className="min-h-10"
                          />
                        ) : (
                          <Input
                            {...field}
                            type="date"
                            className="min-h-10"
                          />
                        )}
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
              <Button
                className="min-h-10 w-full sm:w-auto"
                disabled={closureForm.formState.isSubmitting}
              >
                Record closure
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>Closure calendar</CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadClosures()}
            disabled={loading}
          >
            {loading ? 'Refreshing…' : 'Refresh'}
          </Button>
        </CardHeader>
        <CardContent>
          <DataTable
            data={closures}
            columns={closureColumns}
            getRowKey={(item) => item.id}
            loading={loading}
            loadingText="Loading closures…"
            defaultPageSize={10}
            maxHeightClassName="max-h-[420px]"
            emptyText="No closure dates recorded."
            renderMobileCard={(item) => (
              <article className="space-y-1 rounded-lg border bg-card p-3.5 text-sm shadow-2xs">
                <p className="font-semibold">
                  {dateLabel(`${item.closure_date}T00:00:00`)}
                </p>
                <p className="text-xs text-muted-foreground">{item.reason}</p>
              </article>
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
}
