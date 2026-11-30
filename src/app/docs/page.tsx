'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Cpu,
  FileText,
  FlaskConical,
  History,
  Layers,
  ListTree,
  ShieldCheck,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { EngineeringDocRenderer } from './components/EngineeringDocRenderer';
import { brdDoc } from './data/brd';
import { trdDoc } from './data/trd';
import { hldDoc } from './data/hld';
import { lldDoc } from './data/lld';
import { testingDoc } from './data/testing';
import { promptsHistoryDoc } from './data/promptsHistory';
import type { DocTabId, EngineeringDoc } from './data/types';

type GuideSectionId = 'general' | 'student' | 'manager' | 'admin';

const GUIDE_SECTIONS: Array<{
  id: GuideSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'general', label: 'General & Account Access', icon: UserCheck },
  { id: 'student', label: 'Student Guide', icon: BookOpen },
  { id: 'manager', label: 'Library Manager Guide', icon: Wrench },
  { id: 'admin', label: 'Administrator Guide', icon: ShieldCheck },
];

const ENGINEERING_DOCS: Record<DocTabId, EngineeringDoc> = {
  brd: brdDoc,
  trd: trdDoc,
  hld: hldDoc,
  lld: lldDoc,
  testing: testingDoc,
  prompts: promptsHistoryDoc,
};

const ENGINEERING_TABS: Array<{
  id: DocTabId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'brd',
    label: 'Business Requirements (BRD)',
    shortLabel: 'BRD',
    icon: Briefcase,
  },
  {
    id: 'trd',
    label: 'Technical Requirements (TRD)',
    shortLabel: 'TRD',
    icon: FileText,
  },
  {
    id: 'hld',
    label: 'High-Level Architecture (HLD)',
    shortLabel: 'HLD',
    icon: Layers,
  },
  {
    id: 'lld',
    label: 'Low-Level Architecture (LLD)',
    shortLabel: 'LLD',
    icon: Cpu,
  },
  {
    id: 'testing',
    label: 'Testing & QA',
    shortLabel: 'Testing & QA',
    icon: FlaskConical,
  },
  {
    id: 'prompts',
    label: 'Context & Prompts History',
    shortLabel: 'Prompts History',
    icon: History,
  },
];

function UserGuides() {
  const [section, setSection] = useState<GuideSectionId>('general');

  return (
    <section className="space-y-6" aria-labelledby="user-guides-title">
      <div className="space-y-2 rounded-2xl border border-border bg-card p-6 shadow-xs">
        <Badge variant="secondary">For students and staff</Badge>
        <h2
          id="user-guides-title"
          className="text-2xl font-bold tracking-tight sm:text-3xl"
        >
          User Guides
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Step-by-step instructions for registering, booking cubicles, managing
          passes and wallet credits, and running daily library operations.
        </p>
      </div>

      <nav
        className="flex flex-wrap gap-2"
        aria-label="User guide sections"
      >
        {GUIDE_SECTIONS.map(({ id, label, icon: Icon }) => (
          <Button
            key={id}
            type="button"
            variant={section === id ? 'default' : 'outline'}
            aria-pressed={section === id}
            onClick={() => setSection(id)}
            className="gap-2"
          >
            <Icon className="size-4" />
            <span>{label}</span>
          </Button>
        ))}
      </nav>

      {section === 'general' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="rounded-2xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle>General &amp; Account Access</CardTitle>
              <CardDescription>
                Account creation and sign-in for every role.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <h3 className="font-semibold text-foreground">
                  Create or receive an account
                </h3>
                <p className="mt-1 leading-relaxed text-muted-foreground">
                  Students can create their own account on{' '}
                  <Link className="text-primary underline" href="/register">
                    Register
                  </Link>
                  . Library Managers and Administrators receive accounts
                  provisioned by an Administrator.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">
                  Log in &amp; 15-minute password recovery
                </h3>
                <p className="mt-1 leading-relaxed text-muted-foreground">
                  Use your email address and password on{' '}
                  <Link className="text-primary underline" href="/login">
                    Login
                  </Link>
                  . If you forget your password, open{' '}
                  <Link
                    className="text-primary underline"
                    href="/forgot-password"
                  >
                    Forgot password
                  </Link>{' '}
                  and enter your account email. Check your inbox for a reset
                  link valid for 15 minutes. Open the link to set a new
                  password. If your link expires, request a new one and use the
                  latest email.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle>Changing your password</CardTitle>
              <CardDescription>
                Available to students, managers, and administrators.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
                <li>
                  Click{' '}
                  <strong className="text-foreground">Change password</strong>{' '}
                  in the top navigation bar.
                </li>
                <li>
                  Enter your{' '}
                  <strong className="text-foreground">Current Password</strong>.
                </li>
                <li>
                  Enter and confirm your{' '}
                  <strong className="text-foreground">New Password</strong>. It
                  must have at least 8 characters and be different from your
                  current password.
                </li>
                <li>
                  Click{' '}
                  <strong className="text-foreground">Save password</strong>.
                  The page will show a success or error notification.
                </li>
              </ol>
            </CardContent>
          </Card>
        </div>
      )}

      {section === 'student' && (
        <div className="space-y-5">
          <Card className="rounded-2xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle>Student Guide · Student Workspace</CardTitle>
              <CardDescription>
                Open the Book / Dashboard link in the navigation bar or visit{' '}
                <Link className="text-primary underline" href="/dashboard/passes">
                  /dashboard
                </Link>{' '}
                (with dedicated tabs for{' '}
                <strong className="text-foreground">My Passes</strong>,{' '}
                <strong className="text-foreground">Book a Cubicle</strong>, and{' '}
                <strong className="text-foreground">Wallet &amp; Refunds</strong>
                ).
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 text-sm md:grid-cols-2">
              <div>
                <h3 className="font-semibold text-foreground">
                  Choose a plan and shift
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-muted-foreground">
                  <li>
                    Daily plans are Full Day only — ₹180 (08:00 AM – 08:00 PM).
                  </li>
                  <li>
                    Weekly plans are Half Day — ₹550 (First Half 08:00 AM –
                    02:00 PM; Second Half 02:00 PM – 08:00 PM), or Full Day —
                    ₹1,050 (08:00 AM – 08:00 PM).
                  </li>
                  <li>
                    Monthly plans are Half Day — ₹1,800 (First Half 08:00 AM –
                    02:00 PM; Second Half 02:00 PM – 08:00 PM), or Full Day —
                    ₹3,500 (08:00 AM – 08:00 PM).
                  </li>
                  <li>
                    First Half and Second Half are compatible on the same
                    cubicle and date, so two students can share it. Full Day
                    conflicts with either half shift.
                  </li>
                </ul>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  First choose Daily, Weekly, or Monthly under Duration. The
                  buttons show the full-day or starting price. Each card under
                  Daily Time Shift shows its current hours and price. Choose the
                  shift that works for you. Daily selects Full Day
                  automatically.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">
                  Book a cubicle
                </h3>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-muted-foreground">
                  <li>
                    Choose a duration and time shift, then pick a start date.
                    Scheduled closures appear in red in the calendar and cannot
                    be selected. End Date is read-only. Daily gives you 1 active
                    study day, Weekly gives you 7, and Monthly gives you 30. If
                    a scheduled closure falls during your pass, the end date
                    moves forward automatically and the form shows how many days
                    were added.
                  </li>
                  <li>
                    Use the live floor map: Available cubicles can be selected;
                    Booked and Offline desks cannot. Filter instantly using the{' '}
                    <strong className="text-foreground">All</strong>,{' '}
                    <strong className="text-foreground">Available</strong>,{' '}
                    <strong className="text-foreground">Booked</strong>, and{' '}
                    <strong className="text-foreground">Offline</strong> pills,
                    the <strong className="text-foreground">Sort</strong>{' '}
                    selector (<code className="text-foreground">Cubicle ID (Asc/Desc)</code>{' '}
                    or <code className="text-foreground">Available First</code>),
                    or the quick cubicle ID search box (plus 50-cubicle block
                    range pills when facility capacity exceeds 30 cubicles).
                  </li>
                  <li>
                    Select an available cubicle and click{' '}
                    <strong className="text-foreground">
                      Confirm &amp; Reserve Seat
                    </strong>
                    . You can book non-overlapping dates or add a complementary
                    half shift if the cubicle is available.
                  </li>
                </ol>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle>Passes, seat changes, and wallet</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6 text-sm md:grid-cols-2">
              <div>
                <h3 className="font-semibold text-foreground">Manage passes</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">
                  Booking Summary shows a red conflict if you already have Full
                  Day coverage (one Full Day pass or both halves), choose a half
                  shift you already hold, or choose Weekly or Monthly Full Day
                  over an existing pass. Daily Full Day can overlap a single
                  paid half shift on any open date. An amber warning names the
                  existing pass and explains the extra cost. You can still
                  confirm if your chosen cubicle is available.
                </p>
                <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-muted-foreground">
                  <li>
                    <strong className="text-foreground">
                      Current Active Subscription
                    </strong>{' '}
                    shows a pass that includes today.
                  </li>
                  <li>
                    <strong className="text-foreground">
                      Upcoming Subscriptions
                    </strong>{' '}
                    lists future passes by start date and shows the days until
                    each begins.
                  </li>
                  <li>
                    <strong className="text-foreground">
                      Subscription History
                    </strong>{' '}
                    contains passes whose end date has passed.
                  </li>
                  <li>
                    On a current or upcoming pass, click{' '}
                    <strong className="text-foreground">Change Seat</strong>,
                    then choose another available operational cubicle. The
                    change applies to the remaining dates.
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">
                  Wallet credits and refunds
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-muted-foreground">
                  <li>
                    When a library closure removes one of your booked days, the
                    system automatically credits your wallet.
                  </li>
                  <li>
                    At checkout, select{' '}
                    <strong className="text-foreground">
                      Use Wallet Credit
                    </strong>{' '}
                    to preview and apply credit toward the plan price.
                  </li>
                  <li>
                    Click{' '}
                    <strong className="text-foreground">
                      Request Refund / Cash Out
                    </strong>{' '}
                    to send a cash/UPI payout request to staff.
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle>Notices and cubicle issues</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm leading-relaxed text-muted-foreground">
              <p>
                Urgent library announcements and notices addressed specifically
                to you appear in the pinned banner at the top of your Student
                Workspace (expandable or dismissible anytime).
              </p>
              <p>
                Click the quick{' '}
                <strong className="text-foreground">Report Issue</strong> button
                in the workspace header (or{' '}
                <strong className="text-foreground">Report Cubicle Issue</strong>{' '}
                on your active subscription), choose the cubicle, describe the
                problem, and submit it for library staff to review.
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {section === 'manager' && (
        <Card className="rounded-2xl border border-border shadow-xs">
          <CardHeader>
            <CardTitle>Library Manager Guide · Operations Portal</CardTitle>
            <CardDescription>
              Open Operations Portal in the navigation bar or visit{' '}
              <Link className="text-primary underline" href="/admin">
                /admin
              </Link>
              .
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 text-sm leading-relaxed">
            <div>
              <h3 className="font-semibold text-foreground">
                Cubicles &amp; Maintenance
              </h3>
              <p className="mt-1 text-muted-foreground">
                In <strong className="text-foreground">Cubicles &amp; Operations</strong>{' '}
                (<code className="text-foreground">/admin/cubicles</code>), set a{' '}
                <strong className="text-foreground">Date</strong> and use{' '}
                <strong className="text-foreground">Search</strong>,{' '}
                <strong className="text-foreground">Sort</strong>, and the{' '}
                <strong className="text-foreground">
                  Compact Grid / Table View
                </strong>{' '}
                toggle, then refine with{' '}
                <strong className="text-foreground">Block Range</strong> pills
                (when capacity exceeds 30 cubicles),{' '}
                <strong className="text-foreground">Availability Status</strong>{' '}
                pills (<code className="text-foreground">All</code>,{' '}
                <code className="text-foreground">Available</code>,{' '}
                <code className="text-foreground">Unbooked</code>,{' '}
                <code className="text-foreground">Booked</code>,{' '}
                <code className="text-foreground">Offline</code>), and{' '}
                <strong className="text-foreground">Open Shift</strong> pills (
                <code className="text-foreground">Any Shift</code>,{' '}
                <code className="text-foreground">1st Half Free</code>,{' '}
                <code className="text-foreground">2nd Half Free</code>,{' '}
                <code className="text-foreground">Full Day Free</code>) with
                live counts. Cubicles show{' '}
                <code className="text-foreground">Unbooked</code>,{' '}
                <code className="text-foreground">Half Open</code>,{' '}
                <code className="text-foreground">Full</code>, or{' '}
                <code className="text-foreground">Offline</code> badges plus
                untruncated occupant names, shift badges, and date ranges. Use{' '}
                <strong className="text-foreground">Set Online</strong> or{' '}
                <strong className="text-foreground">Set Offline</strong> to
                change a cubicle’s status, or{' '}
                <strong className="text-foreground">
                  Reassign a subscription
                </strong>{' '}
                to move future allocations to an operational, conflict-free
                cubicle. Open{' '}
                <strong className="text-foreground">Maintenance Requests</strong>{' '}
                (<code className="text-foreground">/admin/maintenance</code>,
                showing an open-ticket badge in the sidebar) to review student
                reports and click{' '}
                <strong className="text-foreground">Mark resolved</strong> when
                fixed.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">
                Closures &amp; Payouts
              </h3>
              <p className="mt-1 text-muted-foreground">
                In <strong className="text-foreground">Library Closures</strong>{' '}
                (<code className="text-foreground">/admin/closures</code>),
                schedule closure dates—affected allocations are removed and
                students receive wallet credits automatically. Open{' '}
                <strong className="text-foreground">Refund Payouts</strong>{' '}
                (<code className="text-foreground">/admin/payouts</code>,
                with a pending-count badge in the sidebar) and choose{' '}
                <strong className="text-foreground">Mark paid</strong> after
                settling cash/UPI, or{' '}
                <strong className="text-foreground">Reject</strong> to return
                the amount to the student’s wallet.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">
                Notices and student moderation
              </h3>
              <p className="mt-1 text-muted-foreground">
                Use <strong className="text-foreground">Notices Publisher</strong>{' '}
                (<code className="text-foreground">/admin/notices</code>) to
                publish an announcement to all students or search and tag an
                individual student by name or email. In{' '}
                <strong className="text-foreground">Students Directory</strong>{' '}
                (<code className="text-foreground">/admin/students</code>) and
                all operational tables, use search, status filters, page-size
                selectors, and{' '}
                <strong className="text-foreground">
                  First / Previous / Next / Last
                </strong>{' '}
                or direct numeric page-jump controls (or stacked cards on phones)
                to navigate records, and click a student’s name to inspect
                registration details, wallet balance, and subscription history.
                Managers can blacklist student accounts when needed; removing a
                blacklist or changing staff accounts is Administrator-only.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {section === 'admin' && (
        <Card className="rounded-2xl border border-border shadow-xs">
          <CardHeader>
            <CardTitle>Administrator Guide</CardTitle>
            <CardDescription>
              Administrators have all Library Manager capabilities plus account
              and pricing controls.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-relaxed">
            <p className="text-muted-foreground">
              Use the same{' '}
              <strong className="text-foreground">
                Cubicles &amp; Operations
              </strong>
              ,{' '}
              <strong className="text-foreground">
                Maintenance Requests
              </strong>
              ,{' '}
              <strong className="text-foreground">Library Closures</strong>,{' '}
              <strong className="text-foreground">Refund Payouts</strong>, and{' '}
              <strong className="text-foreground">Notices Publisher</strong>{' '}
              routes described in the Library Manager guide.
            </p>
            <div>
              <h3 className="font-semibold text-foreground">
                Administrator-only controls
              </h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-muted-foreground">
                <li>
                  In <strong className="text-foreground">Students Directory</strong>{' '}
                  and <strong className="text-foreground">Staff Directory</strong>,
                  un-blacklist student or staff accounts and soft-delete accounts
                  when appropriate.
                </li>
                <li>
                  Open <strong className="text-foreground">Staff Directory</strong>{' '}
                  (<code className="text-foreground">/admin/staff</code>) to
                  provision a new Library Manager account via{' '}
                  <strong className="text-foreground">
                    Create manager account
                  </strong>
                  .
                </li>
                <li>
                  In <strong className="text-foreground">Cubicles &amp; Operations</strong>{' '}
                  (<code className="text-foreground">/admin/cubicles</code>),
                  use <strong className="text-foreground">Manage Cubicle Capacity</strong>{' '}
                  to scale total cubicles (1–500). Decreasing capacity removes
                  unused highest-numbered cubicles and stops with a warning if
                  any cubicle holds existing bookings or maintenance history.
                </li>
                <li>
                  Open <strong className="text-foreground">Pricing &amp; Shifts</strong>{' '}
                  (<code className="text-foreground">/admin/pricing</code>,
                  shown only to Administrators) to update plan prices and
                  shift start/end times reflected dynamically on the landing
                  page, footer, and student booking screen.
                </li>
              </ul>
            </div>
            <p className="rounded-xl border border-border bg-muted/40 p-3.5 text-muted-foreground">
              The application prevents staff from changing or deleting their own
              account.
            </p>
          </CardContent>
        </Card>
      )}
    </section>
  );
}

export default function DocumentationPage() {
  const [mode, setMode] = useState<'guides' | 'engineering'>('guides');
  const [activeDocId, setActiveDocId] = useState<DocTabId>('brd');
  const tabRefs = useRef<Partial<Record<DocTabId, HTMLElement | null>>>({});

  const activeDoc = ENGINEERING_DOCS[activeDocId];

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % ENGINEERING_TABS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + ENGINEERING_TABS.length) % ENGINEERING_TABS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = ENGINEERING_TABS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextTab = ENGINEERING_TABS[nextIndex];
      setActiveDocId(nextTab.id);
      tabRefs.current[nextTab.id]?.focus();
    }
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-10 sm:px-6">
      {/* Hero Header */}
      <header className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="font-mono text-xs">
                StudySpace.lib Docs · v1.0 → v3.0
              </Badge>
              <Badge variant="outline" className="text-xs">
                Scalable Cubicles · Next.js + Express + MySQL 8
              </Badge>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              StudySpace.lib Documentation Portal
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              End-user guides for students and library staff alongside full
              engineering architecture—covering business requirements, REST API
              contracts, visual database &amp; flow diagrams, locking semantics,
              and build history.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <ArrowLeft className="size-3.5" />
              Back to library home
            </Link>
          </div>
        </div>

        {/* Top-level Mode Switcher */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
          <div
            role="group"
            aria-label="Documentation mode"
            className="inline-flex flex-wrap rounded-xl border border-border bg-muted/40 p-1"
          >
            <Button
              type="button"
              size="sm"
              variant={mode === 'guides' ? 'default' : 'ghost'}
              aria-pressed={mode === 'guides'}
              onClick={() => setMode('guides')}
              className="gap-2 rounded-lg"
            >
              <Users className="size-4" />
              <span>User Guides</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant={mode === 'engineering' ? 'default' : 'ghost'}
              aria-pressed={mode === 'engineering'}
              onClick={() => setMode('engineering')}
              className="gap-2 rounded-lg"
            >
              <Cpu className="size-4" />
              <span>Engineering Docs</span>
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            {mode === 'guides'
              ? 'Showing operational guides for Students, Managers & Administrators.'
              : 'Showing technical specifications, SVG diagrams & development history.'}
          </p>
        </div>
      </header>

      {mode === 'guides' ? (
        <UserGuides />
      ) : (
        <div className="space-y-6">
          {/* Keyboard-accessible Engineering Docs Tab Bar */}
          <div
            role="tablist"
            aria-label="Engineering documentation sections"
            className="flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-2 shadow-xs"
          >
            {ENGINEERING_TABS.map((tab, index) => {
              const Icon = tab.icon;
              const isSelected = activeDocId === tab.id;
              return (
                <Button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={isSelected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  variant={isSelected ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setActiveDocId(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                  className="gap-2 rounded-xl"
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                </Button>
              );
            })}
          </div>

          {/* Mobile Section Quick-Jump */}
          <nav
            aria-label="Jump to section"
            className="rounded-xl border border-border bg-card p-3 lg:hidden"
          >
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <ListTree className="size-3.5" /> On This Page
            </p>
            <div className="flex flex-wrap gap-1.5">
              {activeDoc.sections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => scrollToSection(section.id)}
                  className="rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {section.title}
                </button>
              ))}
            </div>
          </nav>

          {/* Desktop 2-Column Layout with Sticky "On This Page" Nav */}
          <div className="grid gap-8 lg:grid-cols-[240px_1fr] lg:items-start">
            <aside
              aria-label="On this page"
              className="hidden lg:sticky lg:top-24 lg:block lg:self-start"
            >
              <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <ListTree className="size-3.5" /> On This Page
                </p>
                <nav className="space-y-1">
                  {activeDoc.sections.map((section) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(section.id);
                      }}
                      className="block rounded-lg px-2.5 py-1.5 text-xs leading-5 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {section.title}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>

            <div
              role="tabpanel"
              id={`panel-${activeDocId}`}
              aria-labelledby={`tab-${activeDocId}`}
              className="min-w-0"
            >
              <EngineeringDocRenderer doc={activeDoc} />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
