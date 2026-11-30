'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import type { Maintenance, Payout } from './admin-types';

interface AdminPortalContextValue {
  isAdmin: boolean;
  openMaintenanceCount: number;
  pendingPayoutCount: number;
  refreshSidebarCounts: () => Promise<void>;
}

const AdminPortalContext = createContext<AdminPortalContextValue | null>(null);

export function AdminPortalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [openMaintenanceCount, setOpenMaintenanceCount] = useState(0);
  const [pendingPayoutCount, setPendingPayoutCount] = useState(0);

  const refreshSidebarCounts = useCallback(async () => {
    if (!user || user.role === 'student') return;
    const [maintenanceRes, payoutsRes] = await Promise.allSettled([
      api.get<{ maintenance_requests: Maintenance[] }>('/maintenance', {
        params: { status: 'open' },
      }),
      api.get<{ payouts: Payout[] }>('/wallet/payouts'),
    ]);
    if (maintenanceRes.status === 'fulfilled') {
      setOpenMaintenanceCount(
        (maintenanceRes.value.maintenance_requests ?? []).filter(
          (m) => m.status === 'open',
        ).length,
      );
    }
    if (payoutsRes.status === 'fulfilled') {
      setPendingPayoutCount(
        (payoutsRes.value.payouts ?? []).filter(
          (p) => p.status === 'pending_payout',
        ).length,
      );
    }
  }, [user]);

  useEffect(() => {
    void refreshSidebarCounts();
  }, [refreshSidebarCounts]);

  return (
    <AdminPortalContext.Provider
      value={{
        isAdmin,
        openMaintenanceCount,
        pendingPayoutCount,
        refreshSidebarCounts,
      }}
    >
      {children}
    </AdminPortalContext.Provider>
  );
}

export function useAdminPortal(): AdminPortalContextValue {
  const ctx = useContext(AdminPortalContext);
  if (!ctx) {
    throw new Error('useAdminPortal must be used inside AdminPortalProvider');
  }
  return ctx;
}
