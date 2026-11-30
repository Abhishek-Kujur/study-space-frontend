'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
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
import { Input } from '@/components/ui/input';
import { type Plan, errorMessage } from '../_components/admin-types';

type PlanDraft = { price: string; start_time: string; end_time: string };

export default function AdminPricingPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const isAdmin = user?.role === 'admin';

  const [plans, setPlans] = useState<Plan[]>([]);
  const [planDrafts, setPlanDrafts] = useState<Record<number, PlanDraft>>({});
  const [savingPlanId, setSavingPlanId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user && user.role !== 'admin') {
      router.replace('/admin/students');
    }
  }, [authLoading, user, router]);

  const loadPlans = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const res = await api.get<{ plans: Plan[] }>('/pricing-plans');
      setPlans(res.plans);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadPlans();
  }, [loadPlans]);

  useEffect(() => {
    const drafts: Record<number, PlanDraft> = {};
    for (const plan of plans) {
      drafts[plan.id] = {
        price: String(plan.price),
        start_time: plan.start_time || '',
        end_time: plan.end_time || '',
      };
    }
    setPlanDrafts(drafts);
  }, [plans]);

  const savePlanDraft = useCallback(
    async (plan: Plan) => {
      const draft = planDrafts[plan.id] ?? {
        price: String(plan.price),
        start_time: plan.start_time || '',
        end_time: plan.end_time || '',
      };
      const numericPrice = Number(draft.price);
      if (Number.isNaN(numericPrice) || numericPrice < 0) {
        toast.error('Enter a valid non-negative price.');
        return;
      }
      if (!draft.start_time.trim() || !draft.end_time.trim()) {
        toast.error('Start time and end time are required.');
        return;
      }
      setSavingPlanId(plan.id);
      try {
        await api.patch(`/pricing-plans/${plan.id}`, {
          price: numericPrice,
          start_time: draft.start_time.trim(),
          end_time: draft.end_time.trim(),
        });
        toast.success(`${plan.name} updated.`);
        await loadPlans();
      } catch (error) {
        toast.error(errorMessage(error));
      } finally {
        setSavingPlanId(null);
      }
    },
    [planDrafts, loadPlans],
  );

  const pricingColumns = useMemo<DataTableColumn<Plan>[]>(
    () => [
      {
        key: 'name',
        header: 'Plan',
        sortable: true,
        sortAccessor: (plan) => plan.name,
        render: (plan) => (
          <div>
            <div className="font-medium">{plan.name}</div>
            <div className="text-xs capitalize text-muted-foreground">
              {plan.duration_type} · {plan.shift_type.replace('_', ' ')}
            </div>
          </div>
        ),
      },
      {
        key: 'price',
        header: 'Price (₹)',
        sortable: true,
        sortAccessor: (plan) => Number(plan.price),
        render: (plan) => {
          const draft = planDrafts[plan.id] ?? {
            price: String(plan.price),
            start_time: plan.start_time || '',
            end_time: plan.end_time || '',
          };
          return (
            <Input
              type="number"
              step="0.01"
              min="0"
              aria-label={`${plan.name} price`}
              value={draft.price}
              onChange={(event) =>
                setPlanDrafts((prev) => ({
                  ...prev,
                  [plan.id]: { ...draft, price: event.target.value },
                }))
              }
              className="h-9 w-28"
            />
          );
        },
      },
      {
        key: 'start_time',
        header: 'Start Time',
        sortable: true,
        sortAccessor: (plan) => plan.start_time || '',
        render: (plan) => {
          const draft = planDrafts[plan.id] ?? {
            price: String(plan.price),
            start_time: plan.start_time || '',
            end_time: plan.end_time || '',
          };
          return (
            <Input
              type="text"
              aria-label={`${plan.name} start time`}
              value={draft.start_time}
              onChange={(event) =>
                setPlanDrafts((prev) => ({
                  ...prev,
                  [plan.id]: { ...draft, start_time: event.target.value },
                }))
              }
              className="h-9 w-28"
            />
          );
        },
      },
      {
        key: 'end_time',
        header: 'End Time',
        sortable: true,
        sortAccessor: (plan) => plan.end_time || '',
        render: (plan) => {
          const draft = planDrafts[plan.id] ?? {
            price: String(plan.price),
            start_time: plan.start_time || '',
            end_time: plan.end_time || '',
          };
          return (
            <Input
              type="text"
              aria-label={`${plan.name} end time`}
              value={draft.end_time}
              onChange={(event) =>
                setPlanDrafts((prev) => ({
                  ...prev,
                  [plan.id]: { ...draft, end_time: event.target.value },
                }))
              }
              className="h-9 w-28"
            />
          );
        },
      },
      {
        key: 'actions',
        header: 'Action',
        render: (plan) => (
          <Button
            type="button"
            size="sm"
            disabled={savingPlanId === plan.id}
            onClick={() => void savePlanDraft(plan)}
          >
            {savingPlanId === plan.id ? 'Saving…' : 'Save'}
          </Button>
        ),
      },
    ],
    [planDrafts, savingPlanId, savePlanDraft],
  );

  if (!isAdmin) return null;

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Pricing plans &amp; shift timings</CardTitle>
          <CardDescription>
            Price and shift hours apply dynamically to the public landing page,
            footer, and new student bookings.
          </CardDescription>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadPlans()}
          disabled={loading}
          className="min-h-10 w-full sm:w-auto"
        >
          {loading ? 'Refreshing…' : 'Refresh'}
        </Button>
      </CardHeader>
      <CardContent>
        <DataTable
          data={plans}
          columns={pricingColumns}
          getRowKey={(plan) => plan.id}
          loading={loading}
          loadingText="Loading pricing plans…"
          defaultPageSize={10}
          maxHeightClassName="max-h-[460px]"
          emptyText="No pricing plans."
          renderMobileCard={(plan) => {
            const draft = planDrafts[plan.id] ?? {
              price: String(plan.price),
              start_time: plan.start_time || '',
              end_time: plan.end_time || '',
            };
            return (
              <article className="space-y-3 rounded-lg border bg-card p-3.5 text-sm shadow-2xs">
                <div>
                  <p className="font-semibold">{plan.name}</p>
                  <p className="text-xs capitalize text-muted-foreground">
                    {plan.duration_type} · {plan.shift_type.replace('_', ' ')}
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <label className="space-y-1 text-xs font-medium">
                    Price (₹)
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={draft.price}
                      onChange={(event) =>
                        setPlanDrafts((prev) => ({
                          ...prev,
                          [plan.id]: { ...draft, price: event.target.value },
                        }))
                      }
                      className="min-h-10"
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium">
                    Start Time
                    <Input
                      type="text"
                      value={draft.start_time}
                      onChange={(event) =>
                        setPlanDrafts((prev) => ({
                          ...prev,
                          [plan.id]: {
                            ...draft,
                            start_time: event.target.value,
                          },
                        }))
                      }
                      className="min-h-10"
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium">
                    End Time
                    <Input
                      type="text"
                      value={draft.end_time}
                      onChange={(event) =>
                        setPlanDrafts((prev) => ({
                          ...prev,
                          [plan.id]: { ...draft, end_time: event.target.value },
                        }))
                      }
                      className="min-h-10"
                    />
                  </label>
                </div>
                <Button
                  type="button"
                  size="sm"
                  disabled={savingPlanId === plan.id}
                  onClick={() => void savePlanDraft(plan)}
                  className="min-h-10 w-full"
                >
                  {savingPlanId === plan.id ? 'Saving…' : 'Save changes'}
                </Button>
              </article>
            );
          }}
        />
      </CardContent>
    </Card>
  );
}
