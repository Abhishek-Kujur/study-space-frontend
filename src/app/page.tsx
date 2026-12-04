'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import {
  formatINR,
  type PublicPricingPlan,
  summarizePricingPlans,
} from '@/lib/shiftHours';
import {
  BookOpen,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ExternalLink,
  FolderGit2,
  GitBranch,
} from 'lucide-react';

export default function HomePage() {
  const { user } = useAuth();
  const [plans, setPlans] = useState<PublicPricingPlan[]>([]);

  useEffect(() => {
    let active = true;
    api
      .get<{ plans: PublicPricingPlan[] }>('/pricing-plans')
      .then((res) => {
        if (active && Array.isArray(res.plans)) {
          setPlans(res.plans);
        }
      })
      .catch(() => {
        // Retain fallback pricing & shift timings when unauthenticated/offline
      });
    return () => {
      active = false;
    };
  }, []);

  const summary = useMemo(() => summarizePricingPlans(plans), [plans]);

  return (
    <div className="flex flex-1 flex-col overflow-x-hidden bg-slate-50 dark:bg-slate-950">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/50 via-white to-slate-50 py-14 sm:py-24 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
          <div className="mx-auto max-w-5xl space-y-6 px-4 text-center sm:px-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>Smart Study Space &amp; Desk Reservation</span>
            </div>

            <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-6xl dark:text-white">
              Your Dedicated Desk for{' '}
              <br className="hidden sm:inline" />
              <span className="bg-clip-text text-indigo-600">
                Deep, Focused Study
              </span>
            </h1>

            <p className="mx-auto max-w-2xl text-sm text-slate-600 sm:text-lg dark:text-slate-300">
              A private personal study space with ergonomic cubicles, high-speed
              Wi-Fi, and quiet amenities. Bring your own study materials, pick
              your shift, and reserve your desk in seconds.
            </p>

            <div className="flex flex-col items-stretch justify-center gap-3 pt-4 sm:flex-row sm:items-center">
              {user ? (
                user.role === 'student' ? (
                  <Link href="/dashboard/book" className="w-full sm:w-auto">
                    <Button
                      size="lg"
                      className="h-12 w-full gap-2 bg-indigo-600 px-6 text-white hover:bg-indigo-700 sm:w-auto"
                    >
                      <span>Go to Student Workspace</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                ) : (
                  <Link href="/admin/students" className="w-full sm:w-auto">
                    <Button
                      size="lg"
                      className="h-12 w-full gap-2 bg-indigo-600 px-6 text-white hover:bg-indigo-700 sm:w-auto"
                    >
                      <span>Open Staff Operations Portal</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                )
              ) : (
                <>
                  <Link href="/register" className="w-full sm:w-auto">
                    <Button
                      size="lg"
                      className="h-12 w-full gap-2 bg-indigo-600 px-6 text-white hover:bg-indigo-700 sm:w-auto"
                    >
                      <span>Reserve a Cubicle</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/login" className="w-full sm:w-auto">
                    <Button
                      size="lg"
                      variant="outline"
                      className="h-12 w-full px-6 sm:w-auto"
                    >
                      Sign In to Account
                    </Button>
                  </Link>
                </>
              )}
            </div>
            <div>
              <Link
                href="/docs"
                className="inline-flex items-center gap-2 text-sm font-medium text-indigo-700 hover:underline dark:text-indigo-300"
              >
                <BookOpen className="h-4 w-4" /> System documentation
              </Link>
            </div>

            {/* Quick stats pills */}
            <div className="mx-auto grid max-w-3xl grid-cols-2 gap-3 pt-8 text-left sm:grid-cols-4 sm:gap-4 sm:pt-12">
              <div className="rounded-xl border bg-white p-4 shadow-sm dark:bg-slate-900">
                <div className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
                  20+
                </div>
                <div className="text-xs font-medium text-slate-500">
                  Dedicated Desks (C1–C20)
                </div>
              </div>
              <div className="rounded-xl border bg-white p-4 shadow-sm dark:bg-slate-900">
                <div className="text-xl font-bold text-indigo-600 sm:text-2xl">
                  3 Shifts
                </div>
                <div className="text-xs font-medium text-slate-500">
                  1st Half, 2nd Half, Full Day
                </div>
              </div>
              <div className="rounded-xl border bg-white p-4 shadow-sm dark:bg-slate-900">
                <div className="text-xl font-bold text-emerald-600 sm:text-2xl">
                  Zero Overlaps
                </div>
                <div className="text-xs font-medium text-slate-500">
                  Atomic Conflict Prevention
                </div>
              </div>
              <div className="rounded-xl border bg-white p-4 shadow-sm dark:bg-slate-900">
                <div className="text-xl font-bold text-amber-600 sm:text-2xl">
                  {formatINR(summary.dailyPrice)} / day
                </div>
                <div className="text-xs font-medium text-slate-500">
                  Starting subscription tier
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Tiers Section */}
        <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-24">
          <div className="mb-10 space-y-3 text-center sm:mb-12">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Transparent Pricing Plans
            </h2>
            <p className="mx-auto max-w-lg text-sm text-slate-500">
              Affordable access rates for students and exam aspirants. No hidden
              fees or automatic renewals.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Daily Pass */}
            <Card className="flex flex-col justify-between border shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge
                    variant="outline"
                    className="font-semibold text-slate-600"
                  >
                    Daily Pass
                  </Badge>
                </div>
                <CardTitle className="pt-2 text-2xl font-extrabold">
                  {formatINR(summary.dailyPrice)}
                </CardTitle>
                <CardDescription>
                  Ideal for full-day mock tests or single-day focus sessions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Full Day shift only ({summary.fullDayHours})</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Dedicated individual cubicle</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>High-speed Wi-Fi &amp; power outlet</span>
                </div>
              </CardContent>
              <CardFooter>
                <Link
                  href={user?.role === 'student' ? '/dashboard/book' : '/register'}
                  className="w-full"
                >
                  <Button variant="outline" className="min-h-10 w-full">
                    Book Single Day
                  </Button>
                </Link>
              </CardFooter>
            </Card>

            {/* Weekly Plan */}
            <Card className="relative flex flex-col justify-between border-indigo-600 bg-white shadow-md dark:bg-slate-900">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge
                    variant="outline"
                    className="border-indigo-200 font-semibold text-indigo-600"
                  >
                    Weekly Pass (7 Days)
                  </Badge>
                  <Badge className="bg-indigo-600 px-3 py-0.5 text-xs text-white">
                    Most Popular
                  </Badge>
                </div>
                <div className="pt-2">
                  <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    {formatINR(summary.weeklyHalfPrice)} –{' '}
                    {formatINR(summary.weeklyFullPrice)}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    Half Day {formatINR(summary.weeklyHalfPrice)} | Full Day{' '}
                    {formatINR(summary.weeklyFullPrice)}
                  </span>
                </div>
                <CardDescription>
                  Perfect for weekly syllabus targets and exam revisions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    1st Half ({summary.weeklyFirstHours}), 2nd Half (
                    {summary.weeklySecondHours}), or Full Day (
                    {summary.weeklyFullHours})
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Reserved cubicle guaranteed for 7 active study days</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Noise-controlled study environment</span>
                </div>
              </CardContent>
              <CardFooter>
                <Link
                  href={user?.role === 'student' ? '/dashboard/book' : '/register'}
                  className="w-full"
                >
                  <Button className="min-h-10 w-full bg-indigo-600 text-white hover:bg-indigo-700">
                    Book Weekly Plan
                  </Button>
                </Link>
              </CardFooter>
            </Card>

            {/* Monthly Plan */}
            <Card className="flex flex-col justify-between border shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge
                    variant="outline"
                    className="font-semibold text-slate-600"
                  >
                    Monthly Membership
                  </Badge>
                </div>
                <div className="pt-2">
                  <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    {formatINR(summary.monthlyHalfPrice)} –{' '}
                    {formatINR(summary.monthlyFullPrice)}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    Half Day {formatINR(summary.monthlyHalfPrice)} | Full Day{' '}
                    {formatINR(summary.monthlyFullPrice)}
                  </span>
                </div>
                <CardDescription>
                  Comprehensive long-term study for civil services &amp;
                  engineering exams
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>30 active study days dedicated seat lock</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    1st Half ({summary.monthlyFirstHours}), 2nd Half (
                    {summary.monthlySecondHours}), or Full Day (
                    {summary.monthlyFullHours})
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Advance notification 5 days before expiry</span>
                </div>
              </CardContent>
              <CardFooter>
                <Link
                  href={user?.role === 'student' ? '/dashboard/book' : '/register'}
                  className="w-full"
                >
                  <Button variant="outline" className="min-h-10 w-full">
                    Book Monthly Plan
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 pb-14 sm:px-6 sm:pb-16">
          <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50 to-white shadow-sm dark:border-indigo-900 dark:from-indigo-950/40 dark:to-slate-950">
            <CardContent className="flex flex-col gap-6 p-6 sm:p-8">
              <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
                <div className="max-w-2xl space-y-2">
                  <Badge variant="secondary">Engineering handbook</Badge>
                  <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                    System Architecture &amp; Documentation
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Explore how bookings, seat availability, wallet credits, staff
                    operations, and access controls fit together.
                  </p>
                </div>
                <Link href="/docs" className="w-full sm:w-auto">
                  <Button className="min-h-10 w-full gap-2 sm:w-auto">
                    Explore system docs
                    <BookOpen className="size-4" />
                    <ArrowRight className="size-4" />
                  </Button>
                </Link>
              </div>

              <div className="space-y-4 border-t border-indigo-200/70 pt-6 dark:border-indigo-900/70">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FolderGit2 className="size-4 text-indigo-600 dark:text-indigo-400" />
                    <h3 className="text-sm font-semibold tracking-tight sm:text-base">
                      GitHub Repo
                    </h3>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Official source repositories for the web app and REST API.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col justify-between gap-4 rounded-xl border border-indigo-200/80 bg-white/85 p-4 shadow-xs dark:border-indigo-900/80 dark:bg-slate-900/75">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                          <GitBranch className="size-4 text-indigo-600 dark:text-indigo-400" />
                          Frontend Repository
                        </span>
                        <Badge variant="outline" className="font-mono text-xs">
                          study-space-frontend
                        </Badge>
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        Next.js App Router, TypeScript, Tailwind CSS v4, Shadcn
                        UI, Axios ApiClient (deployed on Vercel)
                      </p>
                    </div>
                    <a
                      href="https://github.com/Abhishek-Kujur/study-space-frontend"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 w-fit items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      View Frontend Repo
                      <ExternalLink className="size-3.5" />
                    </a>
                  </div>

                  <div className="flex flex-col justify-between gap-4 rounded-xl border border-indigo-200/80 bg-white/85 p-4 shadow-xs dark:border-indigo-900/80 dark:bg-slate-900/75">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                          <GitBranch className="size-4 text-indigo-600 dark:text-indigo-400" />
                          Backend Repository
                        </span>
                        <Badge variant="outline" className="font-mono text-xs">
                          study-space-backend
                        </Badge>
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        Node.js, Express, TypeScript (tsx), MySQL 8
                        (mysql2/promise), JWT RBAC &amp; ACID transactions
                        (deployed on Render)
                      </p>
                    </div>
                    <a
                      href="https://github.com/Abhishek-Kujur/study-space-backend"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 w-fit items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      View Backend Repo
                      <ExternalLink className="size-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
