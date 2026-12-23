'use client';

import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface CapacityManagerCardProps {
  currentCount: number;
  capacityInput: string;
  updatingCapacity: boolean;
  capacityWarning: string | null;
  onCapacityInputChange: (value: string) => void;
  onAdjustCapacity: (delta: number) => void;
  onSubmitCapacity: (event: FormEvent) => void;
}

export function CapacityManagerCard({
  currentCount,
  capacityInput,
  updatingCapacity,
  capacityWarning,
  onCapacityInputChange,
  onAdjustCapacity,
  onSubmitCapacity,
}: CapacityManagerCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Cubicle Capacity</CardTitle>
        <CardDescription>
          Scale library cubicles dynamically between 1 and 500. Currently
          configured for{' '}
          <strong className="text-foreground">{currentCount}</strong> cubicles.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form
          onSubmit={onSubmitCapacity}
          className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end"
        >
          <label className="space-y-1.5 text-sm font-medium">
            Target cubicle count
            <Input
              type="number"
              min={1}
              max={500}
              value={capacityInput}
              onChange={(event) => onCapacityInputChange(event.target.value)}
              className="mx-2 min-h-10 w-full sm:w-36"
            />
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            {([-10, -1, 1, 10] as const).map((delta) => (
              <Button
                key={delta}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onAdjustCapacity(delta)}
                className="min-h-10 flex-1 sm:flex-initial"
              >
                {delta > 0 ? `+${delta}` : delta}
              </Button>
            ))}
          </div>
          <Button
            type="submit"
            className="min-h-10 w-full sm:w-auto"
            disabled={
              updatingCapacity ||
              !capacityInput ||
              Number.parseInt(capacityInput, 10) === currentCount
            }
          >
            {updatingCapacity ? 'Updating…' : 'Update Capacity'}
          </Button>
        </form>
        {capacityWarning && (
          <div
            role="alert"
            className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100"
          >
            {capacityWarning}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
