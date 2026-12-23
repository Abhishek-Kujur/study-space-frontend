'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Armchair,
  BadgeIndianRupee,
  BarChart3,
  BookOpen,
  Building2,
  CalendarOff,
  Clock,
  CreditCard,
  Loader2,
  Megaphone,
  Menu,
  ShieldCheck,
  Tags,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AdminPortalProvider,
  useAdminPortal,
} from './_components/AdminPortalContext';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
  badgeKey?: 'maintenance' | 'payouts';
}

const ADMIN_NAV_ITEMS: NavItem[] = [
  { href: '/admin/students', label: 'Students Directory', icon: Users },
  {
    href: '/admin/staff',
    label: 'Staff Directory',
    icon: ShieldCheck,
    adminOnly: true,
  },
  {
    href: '/admin/cubicles',
    label: 'Cubicles & Operations',
    icon: Armchair,
  },
  {
    href: '/admin/maintenance',
    label: 'Maintenance Requests',
    icon: Wrench,
    badgeKey: 'maintenance',
  },
  {
    href: '/admin/closures',
    label: 'Library Closures',
    icon: CalendarOff,
  },
  {
    href: '/admin/payments',
    label: 'Pending Payments',
    icon: CreditCard,
  },
  {
    href: '/admin/payouts',
    label: 'Refund Payouts',
    icon: BadgeIndianRupee,
    badgeKey: 'payouts',
  },
  {
    href: '/admin/attendance',
    label: 'Attendance Logs',
    icon: Clock,
  },
  {
    href: '/admin/reports',
    label: 'Reports & Exports',
    icon: BarChart3,
  },
  {
    href: '/admin/libraries',
    label: 'Libraries',
    icon: Building2,
    adminOnly: true,
  },
  { href: '/admin/notices', label: 'Notices Publisher', icon: Megaphone },
  {
    href: '/admin/pricing',
    label: 'Pricing & Shifts',
    icon: Tags,
    adminOnly: true,
  },
  {
    href: '/admin/docs',
    label: 'Documentation',
    icon: BookOpen,
  },
];

function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { isAdmin, openMaintenanceCount, pendingPayoutCount } =
    useAdminPortal();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      const target = pathname ? `?redirect=${encodeURIComponent(pathname)}` : '';
      router.replace(`/login${target}`);
    } else if (!loading && user?.role === 'student') {
      router.replace('/dashboard/passes');
    }
  }, [loading, user, router, pathname]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  if (loading || !user || user.role === 'student') {
    return (
      <div className="flex min-h-[50vh] flex-1 items-center justify-center px-4 py-12 text-muted-foreground">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        <span>Loading operations portal…</span>
      </div>
    );
  }

  const visibleItems = ADMIN_NAV_ITEMS.filter(
    (item) => !item.adminOnly || isAdmin,
  );

  const renderLinks = (onNavigate?: () => void) => (
    <nav aria-label="Operations sections" className="space-y-1">
      {visibleItems.map((item) => {
        const Icon = item.icon;
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        const count =
          item.badgeKey === 'maintenance'
            ? openMaintenanceCount
            : item.badgeKey === 'payouts'
              ? pendingPayoutCount
              : 0;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex min-h-10 items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </span>
            {count > 0 && (
              <Badge
                variant={active ? 'secondary' : 'destructive'}
                className="h-5 min-w-5 shrink-0 justify-center px-1.5 text-[11px]"
              >
                {count}
              </Badge>
            )}
          </Link>
        );
      })}
    </nav>
  );

  const activeItem =
    visibleItems.find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    ) ?? visibleItems[0];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:py-8">
      {/* Mobile Operations Header & Drawer Trigger */}
      <div className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3.5 shadow-xs lg:hidden">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
            {isAdmin ? 'Administrator' : 'Manager'} Portal
          </p>
          <p className="truncate text-sm font-bold text-foreground">
            {activeItem?.label ?? 'Operations'}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setDrawerOpen(true)}
          className="min-h-10 shrink-0 gap-2"
        >
          <Menu className="h-4 w-4" />
          <span>Sections</span>
        </Button>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/50 lg:hidden"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDrawerOpen(false);
          }}
        >
          <aside
            aria-label="Mobile operations navigation"
            className="flex h-full w-72 max-w-[85vw] flex-col border-r bg-background p-4 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <div>
                <p className="text-xs font-medium text-primary">
                  {isAdmin ? 'Administrator' : 'Manager'} workspace
                </p>
                <p className="text-base font-bold">Operations Portal</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close portal menu"
                onClick={() => setDrawerOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderLinks(() => setDrawerOpen(false))}
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside
        aria-label="Operations portal sidebar"
        className="hidden lg:sticky lg:top-22 lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:self-start"
      >
        <div className="space-y-4 rounded-xl border bg-card p-4 shadow-xs">
          <div className="border-b pb-3">
            <p className="text-xs font-medium text-primary">
              {isAdmin ? 'Administrator' : 'Manager'} workspace
            </p>
            <h1 className="text-lg font-bold tracking-tight">
              Operations Portal
            </h1>
          </div>
          {renderLinks()}
        </div>
      </aside>

      {/* Active Route Content */}
      <main className="min-w-0 flex-1 space-y-6">{children}</main>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminPortalProvider>
      <AdminShell>{children}</AdminShell>
    </AdminPortalProvider>
  );
}
