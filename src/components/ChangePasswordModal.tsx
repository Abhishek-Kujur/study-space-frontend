'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import toast from 'react-hot-toast';

type ChangePasswordValues = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export function ChangePasswordModal() {
  const [open, setOpen] = useState(false);
  const form = useForm<ChangePasswordValues>({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });
  const currentPassword = form.watch('currentPassword');

  const submit = form.handleSubmit(async ({ currentPassword, newPassword }) => {
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      toast.success('Password changed successfully.');
      form.reset();
      setOpen(false);
    } catch (error: unknown) {
      const response = (error as { response?: { status?: number; data?: { message?: string; error?: string } } }).response;
      const message = response?.data?.message || response?.data?.error;
      if (response?.status === 401) toast.error(message || 'Current password is incorrect. Please check it and try again.');
      else if (response?.status === 400 || response?.status === 422) toast.error(message || 'Please review the password requirements and try again.');
      else toast.error(message || 'Could not change your password. Please try again.');
    }
  });

  return <>
    <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(true)}>Change password</Button>
    {open && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="change-password-title" className="w-full max-w-md rounded-xl border bg-background shadow-xl">
        <div className="border-b p-5">
          <h2 id="change-password-title" className="text-lg font-semibold">Change password</h2>
          <p className="mt-1 text-sm text-muted-foreground">Choose a new password with at least 8 characters.</p>
        </div>
        <Form {...form}>
          <form onSubmit={submit} className="space-y-4 p-5">
            <FormField control={form.control} name="currentPassword" rules={{ required: 'Current password is required' }} render={({ field }) => <FormItem><FormLabel>Current Password</FormLabel><FormControl><Input {...field} type="password" autoComplete="current-password" /></FormControl><FormMessage /></FormItem>} />
            <FormField control={form.control} name="newPassword" rules={{ required: 'New password is required', minLength: { value: 8, message: 'Use at least 8 characters' }, validate: (value) => value !== currentPassword || 'New password must be different from your current password' }} render={({ field }) => <FormItem><FormLabel>New Password</FormLabel><FormControl><Input {...field} type="password" autoComplete="new-password" /></FormControl><FormMessage /></FormItem>} />
            <FormField control={form.control} name="confirmPassword" rules={{ required: 'Confirm your new password', validate: (value) => value === form.watch('newPassword') || 'Passwords do not match' }} render={({ field }) => <FormItem><FormLabel>Confirm New Password</FormLabel><FormControl><Input {...field} type="password" autoComplete="new-password" /></FormControl><FormMessage /></FormItem>} />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => { form.reset(); setOpen(false); }}>Cancel</Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? 'Saving…' : 'Save password'}</Button>
            </div>
          </form>
        </Form>
      </section>
    </div>}
  </>;
}
