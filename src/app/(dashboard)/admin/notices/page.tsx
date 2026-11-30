'use client';

import { useCallback, useEffect, useState } from 'react';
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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  type Notice,
  type Person,
  dateLabel,
  errorMessage,
} from '../_components/admin-types';

export default function AdminNoticesPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(false);
  const [noticeStudentQuery, setNoticeStudentQuery] = useState('');
  const [noticeStudentResults, setNoticeStudentResults] = useState<Person[]>(
    [],
  );
  const [searchingNoticeStudents, setSearchingNoticeStudents] = useState(false);
  const [selectedNoticeStudent, setSelectedNoticeStudent] =
    useState<Person | null>(null);

  const noticeForm = useForm<{
    title: string;
    content: string;
    target_user_id: string;
  }>({ defaultValues: { title: '', content: '', target_user_id: '' } });

  const loadNotices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ notices: Notice[] }>('/notices');
      setNotices(res.notices);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotices();
  }, [loadNotices]);

  useEffect(() => {
    const query = noticeStudentQuery.trim();
    if (!query) {
      setNoticeStudentResults([]);
      setSearchingNoticeStudents(false);
      return;
    }
    const controller = new AbortController();
    setSearchingNoticeStudents(true);
    const timer = setTimeout(() => {
      void api
        .get<{ users: Person[] }>('/users', {
          params: { role: 'student', search: query, limit: 15 },
          signal: controller.signal,
        })
        .then((result) => {
          if (!controller.signal.aborted) {
            setNoticeStudentResults(result.users);
          }
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            toast.error(errorMessage(error));
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setSearchingNoticeStudents(false);
          }
        });
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [noticeStudentQuery]);

  const submitNotice = noticeForm.handleSubmit(async (values) => {
    try {
      await api.post('/notices', {
        title: values.title,
        content: values.content,
        target_user_id: values.target_user_id
          ? Number(values.target_user_id)
          : null,
      });
      toast.success('Notice published.');
      noticeForm.reset();
      setSelectedNoticeStudent(null);
      setNoticeStudentQuery('');
      setNoticeStudentResults([]);
      await loadNotices();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  });

  const deleteNotice = async (notice: Notice) => {
    try {
      await api.delete(`/notices/${notice.id}`);
      toast.success('Notice deleted.');
      await loadNotices();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
      <Card>
        <CardHeader>
          <CardTitle>Publish a notice</CardTitle>
          <CardDescription>
            Leave the student blank to broadcast to all students.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...noticeForm}>
            <form onSubmit={submitNotice} className="space-y-4">
              <FormField
                control={noticeForm.control}
                name="title"
                rules={{
                  required: 'Title is required',
                  maxLength: {
                    value: 150,
                    message: 'Keep the title under 150 characters',
                  },
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input {...field} className="min-h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={noticeForm.control}
                name="content"
                rules={{
                  required: 'Content is required',
                  minLength: { value: 3, message: 'Add more detail' },
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message</FormLabel>
                    <FormControl>
                      <textarea
                        {...field}
                        rows={5}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={noticeForm.control}
                name="target_user_id"
                render={() => (
                  <FormItem>
                    <FormLabel>Audience</FormLabel>
                    <FormControl>
                      <div className="space-y-2">
                        {selectedNoticeStudent ? (
                          <div className="flex items-center justify-between gap-2 rounded-md border bg-muted/40 px-3 py-2 text-sm">
                            <div className="min-w-0">
                              <p className="truncate font-medium">
                                {selectedNoticeStudent.name}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">
                                {selectedNoticeStudent.email}
                              </p>
                            </div>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setSelectedNoticeStudent(null);
                                noticeForm.setValue('target_user_id', '');
                              }}
                            >
                              Clear (All)
                            </Button>
                          </div>
                        ) : (
                          <>
                            <Input
                              value={noticeStudentQuery}
                              onChange={(event) =>
                                setNoticeStudentQuery(event.target.value)
                              }
                              placeholder="Search student by name or email (leave blank for all)…"
                              className="min-h-10"
                            />
                            {noticeStudentQuery.trim() !== '' && (
                              <div className="max-h-48 overflow-auto rounded-md border bg-background p-1 text-sm shadow-xs">
                                {searchingNoticeStudents ? (
                                  <p className="px-2 py-2 text-xs text-muted-foreground">
                                    Searching students…
                                  </p>
                                ) : noticeStudentResults.length > 0 ? (
                                  noticeStudentResults.map((student) => (
                                    <button
                                      key={student.id}
                                      type="button"
                                      onClick={() => {
                                        setSelectedNoticeStudent(student);
                                        noticeForm.setValue(
                                          'target_user_id',
                                          String(student.id),
                                        );
                                        setNoticeStudentQuery('');
                                        setNoticeStudentResults([]);
                                      }}
                                      className="flex w-full items-center justify-between gap-2 rounded px-2.5 py-2 text-left hover:bg-muted"
                                    >
                                      <span className="min-w-0">
                                        <span className="block truncate font-medium">
                                          {student.name}
                                        </span>
                                        <span className="block truncate text-xs text-muted-foreground">
                                          {student.email}
                                        </span>
                                      </span>
                                      <span className="shrink-0 text-xs capitalize text-muted-foreground">
                                        {student.status}
                                      </span>
                                    </button>
                                  ))
                                ) : (
                                  <p className="px-2 py-2 text-xs text-muted-foreground">
                                    No matching students found.
                                  </p>
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                className="min-h-10 w-full sm:w-auto"
                disabled={noticeForm.formState.isSubmitting}
              >
                Publish notice
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>Published notices</CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadNotices()}
            disabled={loading}
          >
            {loading ? 'Refreshing…' : 'Refresh'}
          </Button>
        </CardHeader>
        <CardContent>
          <div className="max-h-[480px] space-y-3 overflow-y-auto pr-1">
            {notices.map((notice) => (
              <article key={notice.id} className="rounded-lg border p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <h3 className="font-semibold break-words">{notice.title}</h3>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground break-words">
                      {notice.content}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {notice.target_user_id
                        ? `Tagged ${notice.target_user_name || `student #${notice.target_user_id}`}`
                        : 'All students'}{' '}
                      · {dateLabel(notice.created_at)}
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => void deleteNotice(notice)}
                    className="min-h-9 w-full shrink-0 sm:w-auto"
                  >
                    Delete
                  </Button>
                </div>
              </article>
            ))}
            {!notices.length && (
              <p className="text-sm text-muted-foreground">
                No notices published.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
