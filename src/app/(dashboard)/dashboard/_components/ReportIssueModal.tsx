'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { X } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useStudentPortal } from './StudentPortalContext';

interface MaintenanceFormValues {
  seat_id: string;
  issue_description: string;
}

export function ReportIssueModal() {
  const {
    seatDirectory,
    currentSubscription,
    maintenanceOpen,
    maintenanceSeatId,
    closeMaintenanceModal,
  } = useStudentPortal();

  const maintenanceForm = useForm<MaintenanceFormValues>({
    defaultValues: {
      seat_id: '',
      issue_description: '',
    },
  });

  useEffect(() => {
    if (!maintenanceOpen) return;
    const defaultSeat =
      maintenanceSeatId ??
      currentSubscription?.seat_id ??
      seatDirectory[0]?.id ??
      '';
    maintenanceForm.reset({
      seat_id: defaultSeat ? String(defaultSeat) : '',
      issue_description: '',
    });
  }, [
    maintenanceOpen,
    maintenanceSeatId,
    currentSubscription?.seat_id,
    seatDirectory,
    maintenanceForm,
  ]);

  if (!maintenanceOpen) return null;

  const onSubmitMaintenance = async (values: MaintenanceFormValues) => {
    const parsedSeatId = Number(values.seat_id);
    if (!Number.isFinite(parsedSeatId) || parsedSeatId < 1) {
      toast.error('Please choose a cubicle.');
      return;
    }
    try {
      await api.post('/maintenance', {
        seat_id: parsedSeatId,
        issue_description: values.issue_description.trim(),
      });
      toast.success('Cubicle issue reported to library staff.');
      maintenanceForm.reset();
      closeMaintenanceModal();
    } catch (error: unknown) {
      const apiErr = (
        error as {
          response?: { data?: { message?: string; error?: string } };
        }
      ).response?.data;
      toast.error(
        apiErr?.message ||
          apiErr?.error ||
          'Could not submit the maintenance report.',
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeMaintenanceModal();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="maintenance-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border bg-background shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b p-5">
          <div>
            <h2 id="maintenance-title" className="text-lg font-semibold">
              Report a cubicle issue
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Staff will review the reported desk issue promptly.
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close report form"
            onClick={closeMaintenanceModal}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <Form {...maintenanceForm}>
          <form onSubmit={maintenanceForm.handleSubmit(onSubmitMaintenance)}>
            <div className="space-y-4 p-5">
              <FormField
                control={maintenanceForm.control}
                name="seat_id"
                rules={{ required: 'Select the cubicle with an issue.' }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cubicle</FormLabel>
                    <FormControl>
                      <select
                        {...field}
                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="">Select a cubicle</option>
                        {seatDirectory.map((seat) => (
                          <option key={seat.id} value={seat.id}>
                            {seat.seat_identifier}
                            {!seat.is_operational ? ' (Offline)' : ''}
                          </option>
                        ))}
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={maintenanceForm.control}
                name="issue_description"
                rules={{
                  required: 'Describe the issue.',
                  minLength: {
                    value: 5,
                    message: 'Please provide at least 5 characters.',
                  },
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Issue description</FormLabel>
                    <FormControl>
                      <textarea
                        {...field}
                        rows={5}
                        placeholder="Tell us what needs attention…"
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex flex-col-reverse justify-end gap-2 border-t bg-muted/50 p-4 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={closeMaintenanceModal}
                className="min-h-10 w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={maintenanceForm.formState.isSubmitting}
                className="min-h-10 w-full sm:w-auto"
              >
                {maintenanceForm.formState.isSubmitting
                  ? 'Sending…'
                  : 'Submit report'}
              </Button>
            </div>
          </form>
        </Form>
      </section>
    </div>
  );
}
