'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { type Person, errorMessage } from '../_components/admin-types';

export default function AdminStaffPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const isAdmin = user?.role === 'admin';

  const [staff, setStaff] = useState<Person[]>([]);
  const [loadingStaff, setLoadingStaff] = useState(false);

  const managerForm = useForm<{
    name: string;
    email: string;
    password: string;
  }>({ defaultValues: { name: '', email: '', password: '' } });

  useEffect(() => {
    if (!authLoading && user && user.role !== 'admin') {
      router.replace('/admin/students');
    }
  }, [authLoading, user, router]);

  const loadStaff = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingStaff(true);
    try {
      const res = await api.get<{ users: Person[] }>('/users?role=staff');
      setStaff(res.users);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoadingStaff(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadStaff();
  }, [loadStaff]);

  const updateStatus = useCallback(
    async (person: Person, status: string) => {
      try {
        await api.patch(`/users/${person.id}/status`, { status });
        toast.success(`Account marked ${status}.`);
        await loadStaff();
      } catch (error) {
        toast.error(errorMessage(error));
      }
    },
    [loadStaff],
  );

  const deleteUser = useCallback(
    async (person: Person) => {
      if (!window.confirm(`Soft-delete ${person.name}'s account?`)) return;
      try {
        await api.delete(`/users/${person.id}`);
        toast.success('Account deleted.');
        await loadStaff();
      } catch (error) {
        toast.error(errorMessage(error));
      }
    },
    [loadStaff],
  );

  const submitManager = managerForm.handleSubmit(async (values) => {
    try {
      await api.post('/auth/register-manager', values);
      toast.success('Manager account created.');
      managerForm.reset();
      await loadStaff();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  });

  const staffColumns = useMemo<DataTableColumn<Person>[]>(
    () => [
      {
        key: 'name',
        header: 'Name',
        sortable: true,
        sortAccessor: (person) => person.name,
        render: (person) => (
          <div>
            <div className="font-medium">{person.name}</div>
            <div className="text-xs text-muted-foreground">{person.email}</div>
          </div>
        ),
      },
      {
        key: 'role',
        header: 'Role',
        sortable: true,
        sortAccessor: (person) => person.role,
        cellClassName: 'capitalize',
        render: (person) => person.role,
      },
      {
        key: 'status',
        header: 'Status',
        sortable: true,
        sortAccessor: (person) => person.status,
        cellClassName: 'capitalize',
        render: (person) => person.status,
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (person) =>
          person.id !== user?.id ? (
            <div className="flex flex-wrap gap-2">
              {person.status === 'blacklisted' ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void updateStatus(person, 'active')}
                >
                  Un-blacklist
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void updateStatus(person, 'blacklisted')}
                >
                  Blacklist
                </Button>
              )}
              <Button
                size="sm"
                variant="destructive"
                onClick={() => void deleteUser(person)}
              >
                Delete
              </Button>
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">
              Current account
            </span>
          ),
      },
    ],
    [user?.id, updateStatus, deleteUser],
  );

  if (!isAdmin) return null;

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Staff Directory</CardTitle>
          <CardDescription>
            Manage Administrator and Library Manager accounts. Self-actions are
            disabled by policy.
          </CardDescription>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadStaff()}
          disabled={loadingStaff}
          className="min-h-10 w-full sm:w-auto"
        >
          {loadingStaff ? 'Refreshing…' : 'Refresh'}
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <DataTable
          data={staff}
          columns={staffColumns}
          getRowKey={(person) => person.id}
          loading={loadingStaff}
          loadingText="Loading staff accounts…"
          defaultPageSize={10}
          maxHeightClassName="max-h-[380px]"
          emptyText="No staff accounts found."
          renderMobileCard={(person) => (
            <article className="space-y-3 rounded-lg border bg-card p-3.5 text-sm shadow-2xs">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{person.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {person.email}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Badge variant="secondary" className="capitalize">
                    {person.role}
                  </Badge>
                  <Badge variant="outline" className="capitalize">
                    {person.status}
                  </Badge>
                </div>
              </div>
              {person.id !== user?.id ? (
                <div className="flex flex-wrap gap-2 border-t pt-2.5">
                  {person.status === 'blacklisted' ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void updateStatus(person, 'active')}
                      className="min-h-9 flex-1"
                    >
                      Un-blacklist
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void updateStatus(person, 'blacklisted')}
                      className="min-h-9 flex-1"
                    >
                      Blacklist
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => void deleteUser(person)}
                    className="min-h-9"
                  >
                    Delete
                  </Button>
                </div>
              ) : (
                <p className="border-t pt-2 text-xs text-muted-foreground">
                  Current account
                </p>
              )}
            </article>
          )}
        />

        <div className="max-w-2xl border-t pt-5">
          <h2 className="mb-3 font-semibold">Create manager account</h2>
          <Form {...managerForm}>
            <form
              onSubmit={submitManager}
              className="grid gap-3 sm:grid-cols-2"
            >
              {(['name', 'email', 'password'] as const).map((name) => (
                <FormField
                  key={name}
                  control={managerForm.control}
                  name={name}
                  rules={{
                    required: `${name[0].toUpperCase()}${name.slice(1)} is required`,
                    ...(name === 'email'
                      ? {
                          pattern: {
                            value: /\S+@\S+\.\S+/,
                            message: 'Enter a valid email',
                          },
                        }
                      : {}),
                    ...(name === 'password'
                      ? {
                          minLength: {
                            value: 8,
                            message: 'Use at least 8 characters',
                          },
                        }
                      : {}),
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="capitalize">{name}</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className="min-h-10"
                          type={
                            name === 'password'
                              ? 'password'
                              : name === 'email'
                                ? 'email'
                                : 'text'
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
              <Button
                type="submit"
                className="min-h-10 self-end"
                disabled={managerForm.formState.isSubmitting}
              >
                Create manager
              </Button>
            </form>
          </Form>
        </div>
      </CardContent>
    </Card>
  );
}
