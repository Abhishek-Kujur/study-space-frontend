'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Armchair,
  Bell,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  Shield,
  TicketCheck,
  WalletCards,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  StudentPortalProvider,
  useStudentPortal,
} from './_components/StudentPortalContext';
import { ReportIssueModal } from './_components/ReportIssueModal';
import { formatINR } from './_components/student-types';

const STUDENT_TABS = [
  {
    href: '/dashboard/passes',
    label: 'My Passes & Subscriptions',
    shortLabel: 'My Passes',
    icon: TicketCheck,
  },
  {
    href: '/dashboard/book',
    label: 'Book a Cubicle',
    shortLabel: 'Book Cubicle',
    icon: Armchair,
  },
  {
    href: '/dashboard/wallet',
    label: 'Wallet & Refunds',
    shortLabel: 'Wallet',
    icon: WalletCards,
  },
  {
    href: '/dashboard/attendance',
    label: 'Attendance',
    shortLabel: 'Attendance',
    icon: Clock,
  },
  {
    href: '/dashboard/privacy',
    label: 'Privacy & Data',
    shortLabel: 'Privacy',
    icon: Shield,
  },
] as const;

function StudentShell({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const {
    notices,
    creditBalance,
    currentSubscriptions,
    openMaintenanceModal,
  } = useStudentPortal();

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [noticesExpanded, setNoticesExpanded] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      const target = pathname ? `?redirect=${encodeURIComponent(pathname)}` : '';
      router.replace(`/login${target}`);
    } else if (user?.role === 'admin' || user?.role === 'manager') {
      router.replace('/admin/students');
    }
  }, [user, authLoading, router, pathname]);

  if (
    authLoading ||
    !user ||
    user.role === 'admin' ||
    user.role === 'manager'
  ) {
    return (
      <div className="flex min-h-[50vh] flex-1 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  const latestNotice = notices[0] ?? null;

  return (
    <div className="flex flex-1 flex-col bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:py-8">
        {/* Student Header & Quick Report Issue Trigger */}
        <header className="flex flex-col justify-between gap-4 border-b pb-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Student Workspace
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage active passes, reserve cubicles, and track wallet credits
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge
              variant="outline"
              className="border-indigo-200 bg-indigo-50 px-3 py-1 font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300"
            >
              {user.name}
            </Badge>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => openMaintenanceModal()}
              className="min-h-10 gap-2"
            >
              <Wrench className="h-4 w-4" />
              <span>Report Issue</span>
            </Button>
          </div>
        </header>

        {/* Persistent Dismissible / Pinned Notices Banner */}
        {notices.length > 0 && !bannerDismissed && latestNotice && (
          <section
            aria-label="Library notices"
            className="rounded-xl border border-amber-300 bg-amber-50/90 p-4 text-amber-950 shadow-2xs dark:border-amber-800 dark:bg-amber-950/35 dark:text-amber-100"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <Bell className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      {latestNotice.target_user_id === user.id
                        ? 'Personal Notice'
                        : 'Pinned Announcement'}
                    </span>
                    {notices.length > 1 && (
                      <Badge variant="secondary" className="text-[11px]">
                        +{notices.length - 1} more
                      </Badge>
                    )}
                  </div>
                  <h2 className="font-semibold text-sm sm:text-base">
                    {latestNotice.title}
                  </h2>
                  <p className="whitespace-pre-wrap text-xs sm:text-sm opacity-90">
                    {latestNotice.content}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {notices.length > 1 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setNoticesExpanded((prev) => !prev)}
                    className="h-8 gap-1 px-2 text-xs text-amber-900 hover:bg-amber-200/50 dark:text-amber-100"
                  >
                    <span>{noticesExpanded ? 'Hide' : 'All'}</span>
                    {noticesExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </Button>
                )}
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label="Dismiss notices banner"
                  onClick={() => setBannerDismissed(true)}
                  className="h-8 w-8 text-amber-900 hover:bg-amber-200/50 dark:text-amber-100"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {noticesExpanded && notices.length > 1 && (
              <ul className="mt-3 space-y-2 border-t border-amber-300/70 pt-3 dark:border-amber-800/70">
                {notices.slice(1).map((notice) => (
                  <li
                    key={notice.id}
                    className="rounded-lg bg-white/70 p-3 text-xs dark:bg-slate-900/60"
                  >
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold">{notice.title}</span>
                      <Badge variant="outline" className="text-[10px]">
                        {notice.target_user_id === user.id
                          ? 'Personal'
                          : 'Announcement'}
                      </Badge>
                    </div>
                    <p className="whitespace-pre-wrap text-muted-foreground">
                      {notice.content}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {notices.length > 0 && bannerDismissed && (
          <div className="flex justify-end">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setBannerDismissed(false)}
              className="gap-1.5 text-xs"
            >
              <Bell className="h-3.5 w-3.5" />
              <span>Show pinned notices ({notices.length})</span>
            </Button>
          </div>
        )}

        {/* Mobile Tab Navigation + Desktop Sidebar Layout */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Mobile Horizontally Scrollable Navigation Pills */}
          <nav
            aria-label="Student dashboard navigation"
            className="flex gap-2 overflow-x-auto pb-1 lg:hidden"
          >
            {STUDENT_TABS.map((tab) => {
              const Icon = tab.icon;
              const active =
                pathname === tab.href || pathname.startsWith(`${tab.href}/`);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-center text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                      : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.shortLabel}</span>
                </Link>
              );
            })}
          </nav>

          {/* Desktop Sidebar Navigation */}
          <aside
            aria-label="Student dashboard sections"
            className="hidden lg:sticky lg:top-22 lg:flex lg:w-56 xl:w-60 lg:shrink-0 lg:flex-col"
          >
            <div className="space-y-2 rounded-xl border bg-card p-3.5 shadow-xs">
              {STUDENT_TABS.map((tab) => {
                const Icon = tab.icon;
                const active =
                  pathname === tab.href || pathname.startsWith(`${tab.href}/`);
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={`flex min-h-10 items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-primary text-primary-foreground shadow-xs'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{tab.label}</span>
                    </span>
                    {tab.href === '/dashboard/passes' &&
                      currentSubscriptions.length > 0 && (
                        <Badge
                          variant={active ? 'secondary' : 'default'}
                          className="h-5 px-1.5 text-[10px]"
                        >
                          {currentSubscriptions.length}
                        </Badge>
                      )}
                    {tab.href === '/dashboard/wallet' && creditBalance > 0 && (
                      <Badge
                        variant={active ? 'secondary' : 'outline'}
                        className="h-5 px-1.5 text-[10px]"
                      >
                        {formatINR(creditBalance)}
                      </Badge>
                    )}
                  </Link>
                );
              })}
            </div>
          </aside>

          <main className="min-w-0 flex-1 space-y-6">{children}</main>
        </div>
      </div>

      <ReportIssueModal />
    </div>
  );
}

export default function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StudentPortalProvider>
      <StudentShell>{children}</StudentShell>
    </StudentPortalProvider>
  );
}
