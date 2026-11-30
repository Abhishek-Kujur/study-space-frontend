'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  BookOpen,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Shield,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChangePasswordModal } from '@/components/ChangePasswordModal';

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  const cycleTheme = () => {
    const nextTheme =
      theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system';
    setTheme(nextTheme);
  };

  const themeLabel = mounted ? `${theme ?? 'system'} theme` : 'Theme selector';
  const ThemeIcon =
    !mounted || theme === 'system' ? Monitor : theme === 'dark' ? Moon : Sun;

  const handleLogout = () => {
    setMobileMenuOpen(false);
    logout();
    toast.success('Logged out successfully.');
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-lg font-bold"
          onClick={() => setMobileMenuOpen(false)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <BookOpen className="h-5 w-5" />
          </span>
          <span>
            StudySpace<span className="text-primary">.lib</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center justify-end gap-2 md:flex"
        >
          {user?.role === 'student' && (
            <Link href="/dashboard/passes">
              <Button variant="ghost" size="sm" className="gap-2">
                <LayoutDashboard className="h-4 w-4" />
                <span>Book / Dashboard</span>
              </Button>
            </Link>
          )}
          {(user?.role === 'manager' || user?.role === 'admin') && (
            <Link href="/admin/students">
              <Button variant="ghost" size="sm" className="gap-2">
                <Shield className="h-4 w-4" />
                <span>Operations Portal</span>
              </Button>
            </Link>
          )}
          <Link href="/docs">
            <Button variant="ghost" size="sm" className="gap-1.5">
              <FileText className="h-4 w-4" />
              <span>Documentation</span>
            </Button>
          </Link>

          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={`Switch theme (current: ${themeLabel})`}
            title={`Current: ${themeLabel}. Click to change.`}
            onClick={cycleTheme}
          >
            <ThemeIcon className="h-4 w-4" />
          </Button>

          {user ? (
            <>
              <ChangePasswordModal />
              <div className="flex items-center gap-2 rounded-full border px-3 py-1 text-xs">
                <UserIcon className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="max-w-32 truncate font-medium">
                  {user.name}
                </span>
                <Badge
                  variant={user.role === 'admin' ? 'destructive' : 'secondary'}
                  className="px-1.5 py-0 text-[10px] capitalize"
                >
                  {user.role}
                </Badge>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="gap-1.5"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </Button>
            </>
          ) : loading ? (
            <span
              className="h-8 w-20 animate-pulse rounded-md bg-muted"
              aria-label="Loading account"
            />
          ) : (
            <div className="flex items-center gap-1.5">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Register</Button>
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile quick controls & hamburger trigger */}
        <div className="flex items-center gap-1.5 md:hidden">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={`Switch theme (current: ${themeLabel})`}
            onClick={cycleTheme}
            className="min-h-10 min-w-10"
          >
            <ThemeIcon className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="min-h-10 min-w-10"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      {mobileMenuOpen && (
        <div className="border-t bg-background px-4 py-4 shadow-md md:hidden">
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-2"
          >
            {user && (
              <div className="mb-1 flex items-center justify-between gap-2 rounded-lg border bg-muted/40 px-3 py-2.5 text-sm">
                <div className="flex min-w-0 items-center gap-2">
                  <UserIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="truncate font-medium">{user.name}</span>
                </div>
                <Badge
                  variant={user.role === 'admin' ? 'destructive' : 'secondary'}
                  className="shrink-0 capitalize"
                >
                  {user.role}
                </Badge>
              </div>
            )}

            {user?.role === 'student' && (
              <>
                <Link
                  href="/dashboard/passes"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button
                    variant="ghost"
                    className="min-h-10 w-full justify-start gap-2"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    <span>My Passes &amp; Dashboard</span>
                  </Button>
                </Link>
                <Link
                  href="/dashboard/book"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button
                    variant="ghost"
                    className="min-h-10 w-full justify-start gap-2"
                  >
                    <BookOpen className="h-4 w-4" />
                    <span>Book a Cubicle</span>
                  </Button>
                </Link>
              </>
            )}

            {(user?.role === 'manager' || user?.role === 'admin') && (
              <Link
                href="/admin/students"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Button
                  variant="ghost"
                  className="min-h-10 w-full justify-start gap-2"
                >
                  <Shield className="h-4 w-4" />
                  <span>Operations Portal</span>
                </Button>
              </Link>
            )}

            <Link href="/docs" onClick={() => setMobileMenuOpen(false)}>
              <Button
                variant="ghost"
                className="min-h-10 w-full justify-start gap-2"
              >
                <FileText className="h-4 w-4" />
                <span>Documentation</span>
              </Button>
            </Link>

            {user ? (
              <div className="mt-1 flex flex-col gap-2 border-t pt-3">
                <ChangePasswordModal
                  triggerClassName="min-h-10 w-full justify-start"
                  onOpenTrigger={() => setMobileMenuOpen(false)}
                />
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  className="min-h-10 w-full justify-start gap-2 text-destructive hover:text-destructive"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </Button>
              </div>
            ) : !loading ? (
              <div className="mt-1 grid grid-cols-2 gap-2 border-t pt-3">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full"
                >
                  <Button variant="outline" className="min-h-10 w-full">
                    Login
                  </Button>
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full"
                >
                  <Button className="min-h-10 w-full">Register</Button>
                </Link>
              </div>
            ) : null}
          </nav>
        </div>
      )}
    </header>
  );
}
