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
import { Input } from '@/components/ui/input';
import {
  type BookingHistory,
  type Person,
  dateLabel,
  errorMessage,
  money,
} from '../_components/admin-types';
import { useAdminPortal } from '../_components/AdminPortalContext';
import { StudentDetailsModal } from '../_components/StudentDetailsModal';

export default function AdminStudentsPage() {
  const { isAdmin } = useAdminPortal();
  const [students, setStudents] = useState<Person[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'active' | 'inactive' | 'blacklisted'
  >('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);

  const [selectedStudent, setSelectedStudent] = useState<Person | null>(null);
  const [studentHistory, setStudentHistory] = useState<BookingHistory[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get<{
        data: Person[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>('/users', {
        params: {
          role: 'student',
          page,
          limit: pageSize,
          ...(debouncedSearch ? { search: debouncedSearch } : {}),
          ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
        },
      });
      setStudents(result.data);
      setTotalItems(result.pagination.total);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, debouncedSearch, statusFilter]);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  const showStudent = useCallback(async (person: Person) => {
    setSelectedStudent(person);
    setStudentHistory([]);
    setLoadingHistory(true);
    try {
      const [detail, history] = await Promise.all([
        api.get<{ user: Person }>(`/users/${person.id}`),
        api.get<{ bookings: BookingHistory[] }>(`/users/${person.id}/history`),
      ]);
      setSelectedStudent(detail.user);
      setStudentHistory(history.bookings);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  const updateStatus = useCallback(
    async (person: Person, status: string) => {
      try {
        await api.patch(`/users/${person.id}/status`, { status });
        toast.success(`Account marked ${status}.`);
        await loadStudents();
      } catch (error) {
        toast.error(errorMessage(error));
      }
    },
    [loadStudents],
  );

  const deleteUser = useCallback(
    async (person: Person) => {
      if (!window.confirm(`Soft-delete ${person.name}'s account?`)) return;
      try {
        await api.delete(`/users/${person.id}`);
        toast.success('Account deleted.');
        await loadStudents();
      } catch (error) {
        toast.error(errorMessage(error));
      }
    },
    [loadStudents],
  );

  const studentColumns = useMemo<DataTableColumn<Person>[]>(
    () => [
      {
        key: 'name',
        header: 'Student',
        sortable: true,
        sortAccessor: (person) => person.name,
        render: (person) => (
          <div>
            <button
              type="button"
              className="font-medium text-primary hover:underline"
              onClick={() => void showStudent(person)}
            >
              {person.name}
            </button>
            <div className="text-xs text-muted-foreground">{person.email}</div>
          </div>
        ),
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
        key: 'credit_balance',
        header: 'Wallet',
        sortable: true,
        sortAccessor: (person) => Number(person.credit_balance || 0),
        render: (person) => money(person.credit_balance),
      },
      {
        key: 'created_at',
        header: 'Joined',
        sortable: true,
        sortAccessor: (person) =>
          person.created_at ? new Date(person.created_at) : null,
        render: (person) => dateLabel(person.created_at),
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (person) => (
          <div className="flex flex-wrap gap-2">
            {person.status !== 'blacklisted' && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => void updateStatus(person, 'blacklisted')}
              >
                Blacklist
              </Button>
            )}
            {isAdmin && person.status === 'blacklisted' && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => void updateStatus(person, 'active')}
              >
                Un-blacklist
              </Button>
            )}
            {isAdmin && (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => void deleteUser(person)}
              >
                Delete
              </Button>
            )}
          </div>
        ),
      },
    ],
    [isAdmin, showStudent, updateStatus, deleteUser],
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Students Directory</CardTitle>
            <CardDescription>
              Student account status, wallet balances, and subscription history.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadStudents()}
            disabled={loading}
            className="min-h-10 w-full sm:w-auto"
          >
            {loading ? 'Refreshing…' : 'Refresh'}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search students by name or email…"
              className="min-h-10 sm:max-w-sm"
            />
            <select
              aria-label="Filter students by status"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(
                  event.target.value as
                    | 'all'
                    | 'active'
                    | 'inactive'
                    | 'blacklisted',
                );
                setPage(1);
              }}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm sm:w-44"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="blacklisted">Blacklisted</option>
            </select>
          </div>

          <DataTable
            data={students}
            columns={studentColumns}
            getRowKey={(person) => person.id}
            loading={loading}
            loadingText="Loading students…"
            emptyText="No students found."
            manualPagination
            page={page}
            pageSize={pageSize}
            totalItems={totalItems}
            onPageChange={(nextPage) => setPage(nextPage)}
            onPageSizeChange={(nextSize) => {
              setPageSize(nextSize);
              setPage(1);
            }}
            maxHeightClassName="max-h-[480px]"
            renderMobileCard={(person) => (
              <article className="space-y-3 rounded-lg border bg-card p-3.5 text-sm shadow-2xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <button
                      type="button"
                      className="truncate text-left font-semibold text-primary hover:underline"
                      onClick={() => void showStudent(person)}
                    >
                      {person.name}
                    </button>
                    <p className="truncate text-xs text-muted-foreground">
                      {person.email}
                    </p>
                  </div>
                  <Badge variant="outline" className="shrink-0 capitalize">
                    {person.status}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-xs text-muted-foreground">
                  <span>
                    Wallet:{' '}
                    <strong className="text-foreground">
                      {money(person.credit_balance)}
                    </strong>
                  </span>
                  <span>Joined {dateLabel(person.created_at)}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => void showStudent(person)}
                    className="min-h-9 flex-1"
                  >
                    View details
                  </Button>
                  {person.status !== 'blacklisted' && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void updateStatus(person, 'blacklisted')}
                      className="min-h-9 flex-1"
                    >
                      Blacklist
                    </Button>
                  )}
                  {isAdmin && person.status === 'blacklisted' && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void updateStatus(person, 'active')}
                      className="min-h-9 flex-1"
                    >
                      Un-blacklist
                    </Button>
                  )}
                  {isAdmin && (
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => void deleteUser(person)}
                      className="min-h-9"
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </article>
            )}
          />
        </CardContent>
      </Card>

      <StudentDetailsModal
        student={selectedStudent}
        history={studentHistory}
        loadingHistory={loadingHistory}
        onClose={() => setSelectedStudent(null)}
      />
    </div>
  );
}
