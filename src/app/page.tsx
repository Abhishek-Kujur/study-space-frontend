'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import {
  Armchair,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Shield,
  Sparkles,
  Zap,
  ArrowRight,
} from 'lucide-react';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="flex flex-1 flex-col bg-slate-50 dark:bg-slate-950">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-20 sm:py-28 bg-gradient-to-b from-indigo-50/50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
          <div className="container mx-auto px-4 sm:px-6 max-w-5xl text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Smart Study Space & Desk Reservation</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white">
              Your Dedicated Desk for <br />
              <span className="text-indigo-600 bg-clip-text">Deep, Focused Study</span>
            </h1>

            <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-600 dark:text-slate-300">
              A private personal study space with ergonomic cubicles, high-speed Wi-Fi, and quiet amenities. Bring your own study materials, pick your shift, and reserve your desk in seconds.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              {user ? (
                user.role === 'student' ? (
                  <Link href="/dashboard">
                    <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2 h-12 px-6">
                      <span>Go to Student Workspace</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                ) : (
                  <Link href="/admin">
                    <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2 h-12 px-6">
                      <span>Open Staff Operations Portal</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                )
              ) : (
                <>
                  <Link href="/register">
                    <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2 h-12 px-6">
                      <span>Reserve a Cubicle</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button size="lg" variant="outline" className="h-12 px-6">
                      Sign In to Account
                    </Button>
                  </Link>
                </>
              )}
            </div>
            <Link href="/docs" className="inline-flex items-center gap-2 text-sm font-medium text-indigo-700 hover:underline dark:text-indigo-300">
              <BookOpen className="h-4 w-4" /> System documentation
            </Link>

            {/* Quick stats pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-12 max-w-3xl mx-auto text-left">
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border shadow-sm">
                <div className="text-2xl font-bold text-slate-900 dark:text-white">20</div>
                <div className="text-xs text-slate-500 font-medium">Standard Desks (C1–C20)</div>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border shadow-sm">
                <div className="text-2xl font-bold text-indigo-600">3 Shifts</div>
                <div className="text-xs text-slate-500 font-medium">1st Half, 2nd Half, Full Day</div>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border shadow-sm">
                <div className="text-2xl font-bold text-emerald-600">Zero Overlaps</div>
                <div className="text-xs text-slate-500 font-medium">Atomic Conflict Prevention</div>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border shadow-sm">
                <div className="text-2xl font-bold text-amber-600">₹180 / day</div>
                <div className="text-xs text-slate-500 font-medium">Starting subscription tier</div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Tiers Section */}
        <section className="py-16 sm:py-24 container mx-auto px-4 sm:px-6 max-w-5xl">
          <div className="text-center space-y-3 mb-12">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Transparent Pricing Plans
            </h2>
            <p className="text-slate-500 text-sm max-w-lg mx-auto">
              Affordable access rates for students and exam aspirants. No hidden fees or automatic renewals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Daily Pass */}
            <Card className="border shadow-sm flex flex-col justify-between">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <Badge variant="outline" className="font-semibold text-slate-600">
                    Daily Pass
                  </Badge>
                </div>
                <CardTitle className="text-2xl font-extrabold pt-2">₹180</CardTitle>
                <CardDescription>Ideal for full-day mock tests or single-day focus sessions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  <span>Full Day shift only (8:00 AM – 8:00 PM)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  <span>Dedicated individual cubicle</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  <span>High-speed Wi-Fi & power outlet</span>
                </div>
              </CardContent>
              <CardFooter>
                <Link href="/register" className="w-full">
                  <Button variant="outline" className="w-full">
                    Book Single Day
                  </Button>
                </Link>
              </CardFooter>
            </Card>

            {/* Weekly Plan */}
            <Card className="border-indigo-600 shadow-md relative flex flex-col justify-between bg-white dark:bg-slate-900">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-indigo-600 text-white text-xs px-3 py-0.5">
                  Most Popular
                </Badge>
              </div>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <Badge variant="outline" className="font-semibold text-indigo-600 border-indigo-200">
                    Weekly Pass (7 Days)
                  </Badge>
                </div>
                <div className="pt-2">
                  <span className="text-2xl font-extrabold text-slate-900 dark:text-white">₹500 – ₹1,050</span>
                  <span className="text-xs text-slate-500 block mt-0.5">Half Day ₹500 | Full Day ₹1,050</span>
                </div>
                <CardDescription>Perfect for weekly syllabus targets and exam revisions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  <span>Choose Half Day (8am-2pm / 2pm-8pm) or Full Day</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  <span>Reserved cubicle guaranteed for 7 consecutive days</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  <span>Noise-controlled study environment</span>
                </div>
              </CardContent>
              <CardFooter>
                <Link href="/register" className="w-full">
                  <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">
                    Book Weekly Plan
                  </Button>
                </Link>
              </CardFooter>
            </Card>

            {/* Monthly Plan */}
            <Card className="border shadow-sm flex flex-col justify-between">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <Badge variant="outline" className="font-semibold text-slate-600">
                    Monthly Membership
                  </Badge>
                </div>
                <div className="pt-2">
                  <span className="text-2xl font-extrabold text-slate-900 dark:text-white">₹1,800 – ₹3,500</span>
                  <span className="text-xs text-slate-500 block mt-0.5">Half Day ₹1,800 | Full Day ₹3,500</span>
                </div>
                <CardDescription>Comprehensive long-term study for civil services & engineering exams</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  <span>30 days dedicated seat lock</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  <span>First Half, Second Half, or Full Day shift</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  <span>Advance notification 5 days before expiry</span>
                </div>
              </CardContent>
              <CardFooter>
                <Link href="/register" className="w-full">
                  <Button variant="outline" className="w-full">
                    Book Monthly Plan
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          </div>
        </section>
        <section className="container mx-auto max-w-5xl px-4 pb-16 sm:px-6">
          <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50 to-white shadow-sm dark:border-indigo-900 dark:from-indigo-950/40 dark:to-slate-950">
            <CardContent className="flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="max-w-2xl space-y-2">
                <Badge variant="secondary">Engineering handbook</Badge>
                <h2 className="text-2xl font-bold tracking-tight">System Architecture &amp; Documentation</h2>
                <p className="text-sm text-muted-foreground">Explore how bookings, seat availability, wallet credits, staff operations, and access controls fit together.</p>
              </div>
              <Link href="/docs"><Button className="gap-2">Explore system docs <BookOpen className="size-4" /><ArrowRight className="size-4" /></Button></Link>
            </CardContent>
          </Card>
        </section>
      </main>

    </div>
  );
}
