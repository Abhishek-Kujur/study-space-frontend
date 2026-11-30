'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
  type LibraryClosure,
  type Notice,
  type PricingPlan,
  type Seat,
  type Subscription,
  type WalletTransaction,
  dateKey,
  localTodayKey,
} from './student-types';

interface StudentPortalContextValue {
  bookings: Subscription[];
  loadingBookings: boolean;
  pricingPlans: PricingPlan[];
  creditBalance: number;
  walletTransactions: WalletTransaction[];
  notices: Notice[];
  closures: LibraryClosure[];
  seatDirectory: Seat[];
  todayStr: string;
  currentSubscriptions: Subscription[];
  currentSubscription: Subscription | null;
  upcomingBookings: Subscription[];
  pastBookings: Subscription[];
  availabilityRevision: number;
  bumpAvailabilityRevision: () => void;
  refreshUserData: () => Promise<void>;
  refreshWalletOnly: () => Promise<void>;
  maintenanceOpen: boolean;
  maintenanceSeatId: number | null;
  openMaintenanceModal: (seatId?: number) => void;
  closeMaintenanceModal: () => void;
}

const StudentPortalContext = createContext<StudentPortalContextValue | null>(
  null,
);

export function StudentPortalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Subscription[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [pricingPlans, setPricingPlans] = useState<PricingPlan[]>([]);
  const [creditBalance, setCreditBalance] = useState(0);
  const [walletTransactions, setWalletTransactions] = useState<
    WalletTransaction[]
  >([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [closures, setClosures] = useState<LibraryClosure[]>([]);
  const [seatDirectory, setSeatDirectory] = useState<Seat[]>([]);
  const [todayStr, setTodayStr] = useState<string>('');
  const [availabilityRevision, setAvailabilityRevision] = useState(0);
  const [maintenanceOpen, setMaintenanceOpen] = useState(false);
  const [maintenanceSeatId, setMaintenanceSeatId] = useState<number | null>(
    null,
  );

  useEffect(() => {
    setTodayStr(localTodayKey());
  }, []);

  const refreshUserData = useCallback(async () => {
    if (!user || user.role !== 'student') return;
    try {
      setLoadingBookings(true);
      const [bookingsRes, plansRes] = await Promise.all([
        api.get<{ count: number; bookings: Subscription[] }>('/bookings/my'),
        api
          .get<{ plans: PricingPlan[] }>('/pricing-plans')
          .catch(() => ({ plans: [] })),
      ]);

      setBookings(bookingsRes.bookings);
      setPricingPlans(plansRes.plans);

      const [walletSummary, noticesResult, closuresResult, seatsResult] =
        await Promise.allSettled([
          api.get<{
            credit_balance: number | string;
            transactions?: WalletTransaction[];
          }>('/wallet/my'),
          api.get<{ notices: Notice[] }>('/notices'),
          api.get<{ closures: LibraryClosure[] }>('/closures'),
          api.get<{ seats: Seat[] }>('/seats'),
        ]);

      if (walletSummary.status === 'fulfilled') {
        setCreditBalance(Number(walletSummary.value.credit_balance || 0));
        setWalletTransactions(walletSummary.value.transactions || []);
      }
      if (noticesResult.status === 'fulfilled') {
        setNotices(noticesResult.value.notices || []);
      }
      if (closuresResult.status === 'fulfilled') {
        setClosures(closuresResult.value.closures || []);
      }
      if (seatsResult.status === 'fulfilled') {
        setSeatDirectory(seatsResult.value.seats || []);
      }
    } catch (error: unknown) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoadingBookings(false);
    }
  }, [user]);

  const refreshWalletOnly = useCallback(async () => {
    const walletRes = await api.get<{
      credit_balance: number | string;
      transactions?: WalletTransaction[];
    }>('/wallet/my');
    setCreditBalance(Number(walletRes.credit_balance || 0));
    setWalletTransactions(walletRes.transactions || []);
  }, []);

  useEffect(() => {
    if (user?.role === 'student') {
      void refreshUserData();
    }
  }, [user, refreshUserData]);

  const currentSubscriptions = useMemo(
    () =>
      bookings
        .filter(
          (booking) =>
            booking.payment_status === 'completed' &&
            todayStr !== '' &&
            dateKey(booking.start_date) <= todayStr &&
            dateKey(booking.end_date) >= todayStr,
        )
        .sort((a, b) =>
          dateKey(a.start_date).localeCompare(dateKey(b.start_date)),
        ),
    [bookings, todayStr],
  );

  const currentSubscription = currentSubscriptions[0] ?? null;

  const upcomingBookings = useMemo(
    () =>
      bookings
        .filter((booking) => todayStr !== '' && dateKey(booking.start_date) > todayStr)
        .sort((a, b) =>
          dateKey(a.start_date).localeCompare(dateKey(b.start_date)),
        ),
    [bookings, todayStr],
  );

  const pastBookings = useMemo(
    () =>
      bookings
        .filter((booking) => todayStr !== '' && dateKey(booking.end_date) < todayStr)
        .sort((a, b) =>
          dateKey(b.start_date).localeCompare(dateKey(a.start_date)),
        ),
    [bookings, todayStr],
  );

  const bumpAvailabilityRevision = useCallback(() => {
    setAvailabilityRevision((prev) => prev + 1);
  }, []);

  const openMaintenanceModal = useCallback(
    (seatId?: number) => {
      setMaintenanceSeatId(
        seatId ?? currentSubscription?.seat_id ?? seatDirectory[0]?.id ?? null,
      );
      setMaintenanceOpen(true);
    },
    [currentSubscription?.seat_id, seatDirectory],
  );

  const closeMaintenanceModal = useCallback(() => {
    setMaintenanceOpen(false);
  }, []);

  return (
    <StudentPortalContext.Provider
      value={{
        bookings,
        loadingBookings,
        pricingPlans,
        creditBalance,
        walletTransactions,
        notices,
        closures,
        seatDirectory,
        todayStr,
        currentSubscriptions,
        currentSubscription,
        upcomingBookings,
        pastBookings,
        availabilityRevision,
        bumpAvailabilityRevision,
        refreshUserData,
        refreshWalletOnly,
        maintenanceOpen,
        maintenanceSeatId,
        openMaintenanceModal,
        closeMaintenanceModal,
      }}
    >
      {children}
    </StudentPortalContext.Provider>
  );
}

export function useStudentPortal(): StudentPortalContextValue {
  const ctx = useContext(StudentPortalContext);
  if (!ctx) {
    throw new Error(
      'useStudentPortal must be used inside StudentPortalProvider',
    );
  }
  return ctx;
}
