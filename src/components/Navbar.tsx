'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { BookOpen, LayoutDashboard, LogOut, Monitor, Moon, Shield, Sun, User as UserIcon } from 'lucide-react';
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

  useEffect(() => setMounted(true), []);

  const cycleTheme = () => {
    const nextTheme = theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system';
    setTheme(nextTheme);
  };

  const themeLabel = mounted ? `${theme ?? 'system'} theme` : 'Theme selector';
  const ThemeIcon = !mounted || theme === 'system' ? Monitor : theme === 'dark' ? Moon : Sun;

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully.');
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-bold text-lg">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <BookOpen className="h-5 w-5" />
          </span>
          <span>StudySpace<span className="text-primary">.lib</span></span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center justify-end gap-1 sm:gap-2">
          {user?.role === 'student' && (
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="gap-2">
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">Book / Dashboard</span>
              </Button>
            </Link>
          )}
          {(user?.role === 'manager' || user?.role === 'admin') && (
            <Link href="/admin">
              <Button variant="ghost" size="sm" className="gap-2">
                <Shield className="h-4 w-4" />
                <span className="hidden sm:inline">Operations Portal</span>
              </Button>
            </Link>
          )}
          <Link href="/docs">
            <Button variant="ghost" size="sm">Documentation</Button>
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
              <div className="hidden items-center gap-2 rounded-full border px-3 py-1 text-xs sm:flex">
                <UserIcon className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="max-w-32 truncate font-medium">{user.name}</span>
                <Badge variant={user.role === 'admin' ? 'destructive' : 'secondary'} className="capitalize text-[10px] px-1.5 py-0">
                  {user.role}
                </Badge>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout} className="gap-1.5">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </>
          ) : loading ? (
            <span className="h-8 w-20 animate-pulse rounded-md bg-muted" aria-label="Loading account" />
          ) : (
            <div className="flex items-center gap-1">
              <Link href="/login"><Button variant="ghost" size="sm">Login</Button></Link>
              <Link href="/register"><Button size="sm">Register</Button></Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
