'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/context/AuthContext';
import { DatePicker, ReadOnlyDate } from '@/components/ui/date-picker';
import { Button } from '@/components/ui/button';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@/components/ui/form';
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
	DataTable,
	type DataTableColumn,
} from '@/components/ui/data-table';
import { api } from '@/lib/api';
import { format, addDays, parseISO, startOfDay } from 'date-fns';
import {
	Armchair,
	CalendarDays,
	CheckCircle2,
	Clock,
	Sparkles,
	Loader2,
	Layers,
	X,
	Wrench,
	WalletCards,
	Megaphone,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface Seat {
	id: number;
	seat_identifier: string;
	is_operational: boolean;
}

type Duration = 'daily' | 'weekly' | 'monthly';
type Shift = 'full' | 'first_half' | 'second_half';

const DURATIONS = [
	{ value: 'daily', label: 'Daily', days: 1 },
	{ value: 'weekly', label: 'Weekly', days: 7 },
	{ value: 'monthly', label: 'Monthly', days: 30 },
] as const;

const SHIFTS = [
	{ value: 'first_half', label: '1st Half' },
	{ value: 'second_half', label: '2nd Half' },
	{ value: 'full', label: 'Full Day' },
] as const;

const optionClass = (selected: boolean) =>
	'flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg border p-2 text-center text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 ' +
	(selected ? 'border-primary bg-primary/10 font-semibold text-foreground' : 'bg-background text-muted-foreground hover:border-primary/50');

function previewBookingSchedule(start: Date, activeDays: number, closedDates: Set<string>) {
	if (closedDates.has(format(start, 'yyyy-MM-dd'))) return null;

	let endDate = start;
	const allocationDates: string[] = [];
	let closedDaysSkipped = 0;
	while (allocationDates.length < activeDays) {
		const date = format(endDate, 'yyyy-MM-dd');
		if (closedDates.has(date)) closedDaysSkipped++;
		else allocationDates.push(date);
		if (allocationDates.length < activeDays) endDate = addDays(endDate, 1);
	}
	return { endDate, closedDaysSkipped, allocationDates };
}

interface SeatAvailability {
	seats: Seat[];
	query: { end_date: string; closed_days_skipped: number; allocation_dates: string[] };
}

const noSeats: Seat[] = [];

interface PricingPlan {
	id: number;
	name: string;
	duration_type: Duration;
	shift_type: Shift;
	price: string | number;
	is_active: boolean;
	start_time: string | null;
	end_time: string | null;
}

interface Subscription {
	id: number;
	allocation_dates: string[];
	start_date: string;
	end_date: string;
	shift: 'full' | 'first_half' | 'second_half';
	payment_status: 'pending' | 'completed';
	created_at: string;
	seat_id: number;
	seat_identifier: string;
	pricing_plan_id: number;
	plan_name: string;
	duration_type: string;
	shift_type: string;
	price: string | number;
	amount_paid?: string | number;
}

interface BookingFormValues {
	duration: Duration;
	shift: Shift;
	startDate: Date | undefined;
	seatId: number | null;
	useWalletCredit: boolean;
}

interface WalletTransaction {
	id: number;
	amount: number | string;
	type: 'closure_credit' | 'booking_deduction' | 'refund_payout';
	status: string;
	description?: string;
	created_at?: string;
}

interface Notice {
	id: number;
	title: string;
	content: string;
	target_user_id: number | null;
	created_at: string;
}

interface LibraryClosure {
	id: number;
	closure_date: string;
	reason: string;
}

interface MaintenanceFormValues {
	issue_description: string;
}

const formatINR = (amount: number | string) =>
	`₹${Number(amount).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const localTodayKey = () => {
	const now = new Date();
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const dateKey = (value: string) =>
	value.includes('T')
		? format(new Date(value), 'yyyy-MM-dd')
		: value.slice(0, 10);
const shiftLabel = (value: Subscription['shift']) =>
	({
		full: 'Full Day',
		first_half: 'First Half',
		second_half: 'Second Half',
	})[value];
const getCubicleNumber = (identifier: string) => {
	const parsed = Number.parseInt(identifier.replace(/^\D+/, ''), 10);
	return Number.isFinite(parsed) ? parsed : 0;
};

type BookingOverlap = {
	kind: 'blocked' | 'warning';
	message: string;
	date: string;
	passes: Subscription[];
};

function getBookingOverlap(
	bookings: Subscription[],
	allocationDates: string[],
	duration: Duration,
	shift: Shift,
): BookingOverlap | null {
	const selectedDates = new Set(allocationDates);
	const passesByDate = new Map<string, Subscription[]>();
	for (const booking of bookings) {
		if (booking.payment_status !== 'completed') continue;
		for (const date of booking.allocation_dates) {
			if (!selectedDates.has(date)) continue;
			const passes = passesByDate.get(date) ?? [];
			passes.push(booking);
			passesByDate.set(date, passes);
		}
	}

	const occupiedDays = allocationDates.flatMap((date) => {
		const passes = passesByDate.get(date);
		return passes ? [{ date, passes }] : [];
	});
	const fullDay = occupiedDays.find(({ passes }) =>
		passes.some((pass) => pass.shift === 'full') ||
		(passes.some((pass) => pass.shift === 'first_half') &&
		 passes.some((pass) => pass.shift === 'second_half')),
	);
	if (fullDay) {
		return { kind: 'blocked', message: 'You already have full-day coverage on this date.', ...fullDay };
	}
	if (shift !== 'full') {
		const duplicate = occupiedDays.find(({ passes }) => passes.some((pass) => pass.shift === shift));
		return duplicate ? {
			kind: 'blocked',
			message: 'You already have a booking for this shift on overlapping dates. You can only add the complementary half-shift or non-overlapping dates.',
			...duplicate,
		} : null;
	}

	const overlap = occupiedDays[0];
	if (!overlap) return null;
	return duration === 'daily' ? {
		kind: 'warning',
		message: 'A Daily Full Day pass overlaps your already-paid half-day shift and will incur an extra cost. You can continue with this booking.',
		...overlap,
	} : {
		kind: 'blocked',
		message: 'A Weekly or Monthly Full Day pass cannot overlap an existing active subscription. Book non-overlapping dates or add the complementary half-shift instead.',
		...overlap,
	};
}

export default function StudentDashboard() {
	const router = useRouter();
	const { user, loading: authLoading } = useAuth();

	const [bookings, setBookings] = useState<Subscription[]>([]);
	const [loadingBookings, setLoadingBookings] = useState(true);

	const bookingForm = useForm<BookingFormValues>({
		defaultValues: {
			duration: 'daily',
			shift: 'full',
			startDate: undefined,
			seatId: null,
			useWalletCredit: false,
		},
	});
	const {
		control,
		handleSubmit,
		setValue,
		watch,
		formState: { isSubmitting },
	} = bookingForm;
	const selectedDuration = watch('duration');
	const shift = watch('shift');
	const startDate = watch('startDate');
	const selectedSeatId = watch('seatId');
	const useWalletCredit = watch('useWalletCredit');

	// Pricing plans
	const [pricingPlans, setPricingPlans] = useState<PricingPlan[]>([]);
	const durationPlans = pricingPlans.filter((plan) => plan.duration_type === selectedDuration);
	const selectedPlan = durationPlans.find((plan) => plan.shift_type === shift);
	const [creditBalance, setCreditBalance] = useState(0);
	const [walletTransactions, setWalletTransactions] = useState<
		WalletTransaction[]
	>([]);
	const [notices, setNotices] = useState<Notice[]>([]);
	const [closures, setClosures] = useState<LibraryClosure[]>([]);
	const [seatDirectory, setSeatDirectory] = useState<Seat[]>([]);
	const [seatRangeFilter, setSeatRangeFilter] = useState<string>('all');
	const [availableOnlyFilter, setAvailableOnlyFilter] = useState(false);
	const [justBooked, setJustBooked] = useState(false);
	const [maintenanceOpen, setMaintenanceOpen] = useState(false);
	const [seatChangeTarget, setSeatChangeTarget] =
		useState<Subscription | null>(null);
	const [seatChangeOptions, setSeatChangeOptions] = useState<Seat[]>([]);
	const [loadingSeatChangeOptions, setLoadingSeatChangeOptions] =
		useState(false);
	const [changingSeat, setChangingSeat] = useState(false);
	const maintenanceForm = useForm<MaintenanceFormValues>({
		defaultValues: { issue_description: '' },
	});
	const [todayStr, setTodayStr] = useState<string>('');
	const currentSubscriptions = bookings
		.filter((booking) => booking.payment_status === 'completed' &&
			dateKey(booking.start_date) <= todayStr && dateKey(booking.end_date) >= todayStr)
		.sort((a, b) => dateKey(a.start_date).localeCompare(dateKey(b.start_date)));
	const currentSubscription = currentSubscriptions[0] ?? null;
	const upcomingBookings = bookings
		.filter((booking) => dateKey(booking.start_date) > todayStr)
		.sort((a, b) => dateKey(a.start_date).localeCompare(dateKey(b.start_date)));
	const pastBookings = bookings
		.filter((booking) => dateKey(booking.end_date) < todayStr)
		.sort((a, b) => dateKey(b.start_date).localeCompare(dateKey(a.start_date)));

	useEffect(() => {
		const now = startOfDay(new Date());
		setValue('startDate', now);
		setTodayStr(localTodayKey());
	}, []);

	const closedDateKeys = useMemo(
		() => new Set(closures.map((closure) => closure.closure_date)),
		[closures],
	);
	const closedDates = useMemo(
		() => [...closedDateKeys].map((date) => new Date(date + 'T00:00:00')),
		[closedDateKeys],
	);
	const activeDays = DURATIONS.find((tier) => tier.value === selectedDuration)!.days;
	const startKey = startDate ? format(startDate, 'yyyy-MM-dd') : '';
	const startsOnClosure = closedDateKeys.has(startKey);
	const preview = startDate && startKey >= todayStr
		? previewBookingSchedule(startDate, activeDays, closedDateKeys)
		: null;

	// Availability returns the authoritative schedule if closures changed after loading the calendar.
	const [availability, setAvailability] = useState<{
		key: string;
		result?: SeatAvailability;
		error?: string;
	} | null>(null);
	const [availabilityRevision, setAvailabilityRevision] = useState(0);
	const pricingPlanId = selectedPlan?.id;
	const previewEndKey = preview ? format(preview.endDate, 'yyyy-MM-dd') : '';
	const availabilityKey = pricingPlanId && previewEndKey
		? JSON.stringify([pricingPlanId, startKey, previewEndKey, shift, availabilityRevision])
		: null;
	const currentAvailability = availability?.key === availabilityKey ? availability : null;
	const availableSeats = currentAvailability?.result?.seats ?? noSeats;
	const loadingSeats = availabilityKey !== null && !currentAvailability;
	const confirmedSchedule = currentAvailability?.result?.query;
	const endDate = confirmedSchedule
		? new Date(confirmedSchedule.end_date + 'T00:00:00')
		: currentAvailability?.error ? undefined : preview?.endDate;
	const closedDaysSkipped = confirmedSchedule?.closed_days_skipped ?? preview?.closedDaysSkipped ?? 0;
	const bookingOverlap = selectedPlan && endDate ? getBookingOverlap(
		bookings,
		confirmedSchedule?.allocation_dates ?? preview?.allocationDates ?? [],
		selectedPlan.duration_type,
		selectedPlan.shift_type,
	) : null;
	const visibleBookingOverlap =
		justBooked && !selectedSeatId ? null : bookingOverlap;
	const bookingBlocked = visibleBookingOverlap?.kind === 'blocked';
	const bookingSubmitting = isSubmitting;

	// Redirect unauthenticated users and route staff away before student UI renders.
	useEffect(() => {
		if (!authLoading && !user) {
			router.replace('/login');
		} else if (user?.role === 'admin' || user?.role === 'manager') {
			router.replace('/admin');
		}
	}, [user, authLoading, router]);

	// Load user's bookings and pricing plans
	const loadUserData = async () => {
		try {
			setLoadingBookings(true);
			const [bookingsRes, plansRes] = await Promise.all([
				api.get<{ count: number; bookings: Subscription[] }>(
					'/bookings/my',
				),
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
				setCreditBalance(
					Number(walletSummary.value.credit_balance || 0),
				);
				setWalletTransactions(walletSummary.value.transactions || []);
			}
			if (noticesResult.status === 'fulfilled')
				setNotices(noticesResult.value.notices || []);
			if (closuresResult.status === 'fulfilled') {
				setClosures(closuresResult.value.closures || []);
			}
			if (seatsResult.status === 'fulfilled') {
				setSeatDirectory(seatsResult.value.seats || []);
			}
		} catch (error: any) {
			console.error(
				'Failed to load dashboard data:',
				error.response?.data?.message || error.message,
			);
		} finally {
			setLoadingBookings(false);
		}
	};

	useEffect(() => {
		if (user?.role === 'student') {
			loadUserData();
		}
	}, [user]);

	const changePlanSelection = (duration: Duration, nextShift: Shift) => {
		setJustBooked(false);
		setValue('duration', duration);
		setValue('shift', nextShift);
		setValue('seatId', null);
	};

	const changeDuration = (duration: Duration) => {
		if (duration === selectedDuration) return;
		const plansForDuration = pricingPlans.filter((plan) => plan.duration_type === duration);
		const nextShift = duration === 'daily'
			? 'full'
			: plansForDuration.find((plan) => plan.shift_type === shift)?.shift_type
				?? plansForDuration.find((plan) => plan.shift_type === 'full')?.shift_type
				?? plansForDuration[0]?.shift_type
				?? 'full';
		changePlanSelection(duration, nextShift);
	};

	useEffect(() => {
		setValue('seatId', null);
		if (!availabilityKey) return;

		const controller = new AbortController();
		void api.get<SeatAvailability>('/seats/availability', {
			params: { start_date: startKey, pricing_plan_id: pricingPlanId },
			signal: controller.signal,
		}).then((result) => {
			if (!controller.signal.aborted) setAvailability({ key: availabilityKey, result });
		}).catch((error: unknown) => {
			if (controller.signal.aborted) return;
			const apiError = (error as { response?: { data?: { error?: string } } }).response?.data?.error;
			setAvailability({ key: availabilityKey, error: apiError || 'Could not check cubicle availability.' });
		});

		return () => controller.abort();
	}, [availabilityKey, startKey, pricingPlanId, setValue]);

	const orderedSeats = useMemo(() => {
		if (seatDirectory.length > 0) return seatDirectory;
		if (availableSeats.length > 0) return availableSeats;
		return Array.from({ length: 20 }, (_, i) => ({
			id: i + 1,
			seat_identifier: `C${i + 1}`,
			is_operational: true,
		}));
	}, [seatDirectory, availableSeats]);

	const allSeatIdentifiers = useMemo(
		() => orderedSeats.map((s) => s.seat_identifier),
		[orderedSeats],
	);

	const totalCubicles =
		seatDirectory.length > 0
			? seatDirectory.length
			: allSeatIdentifiers.length;

	const seatRangeBlocks = useMemo(() => {
		if (totalCubicles <= 30) return [];
		const maxNum = orderedSeats.reduce(
			(max, seat) => Math.max(max, getCubicleNumber(seat.seat_identifier)),
			totalCubicles,
		);
		const blocks: Array<{
			id: string;
			label: string;
			start: number;
			end: number;
		}> = [];
		for (let start = 1; start <= maxNum; start += 50) {
			const end = Math.min(start + 49, maxNum);
			blocks.push({
				id: `${start}-${end}`,
				label: `C${start}–C${end}`,
				start,
				end,
			});
		}
		return blocks;
	}, [orderedSeats, totalCubicles]);

	const availableSeatMap = useMemo(() => {
		const map = new Map<string, Seat>();
		availableSeats.forEach((s) => map.set(s.seat_identifier, s));
		return map;
	}, [availableSeats]);

	const seatDirectoryByName = useMemo(
		() =>
			new Map(seatDirectory.map((seat) => [seat.seat_identifier, seat])),
		[seatDirectory],
	);

	const activeRangeBlock = useMemo(() => {
		if (totalCubicles <= 30 || seatRangeFilter === 'all') return null;
		return seatRangeBlocks.find((b) => b.id === seatRangeFilter) ?? null;
	}, [totalCubicles, seatRangeFilter, seatRangeBlocks]);

	const effectiveAvailableOnly = totalCubicles > 30 && availableOnlyFilter;

	const visibleSeatIdentifiers = useMemo(() => {
		return allSeatIdentifiers.filter((identifier) => {
			if (activeRangeBlock) {
				const num = getCubicleNumber(identifier);
				if (num < activeRangeBlock.start || num > activeRangeBlock.end) {
					return false;
				}
			}
			if (effectiveAvailableOnly) {
				const seat = availableSeatMap.get(identifier);
				const directorySeat = seatDirectoryByName.get(identifier);
				const isNonOperational = directorySeat
					? !directorySeat.is_operational
					: false;
				if (!seat || isNonOperational) return false;
			}
			return true;
		});
	}, [
		allSeatIdentifiers,
		activeRangeBlock,
		effectiveAvailableOnly,
		availableSeatMap,
		seatDirectoryByName,
	]);

	// Submit Booking
	const handleBookSeat = async (values: BookingFormValues) => {
		if (bookingBlocked || loadingBookings || !values.seatId || !values.startDate) return;
		const plan = pricingPlans.find(
			(item) => item.duration_type === values.duration && item.shift_type === values.shift,
		);
		if (!plan || !availableSeats.some((seat) => seat.id === values.seatId)) return;

		const startStr = format(values.startDate, 'yyyy-MM-dd');

		try {
			await api.post('/bookings', {
				seat_id: values.seatId,
				pricing_plan_id: plan.id,
				start_date: startStr,
				shift: values.shift,
				...(values.useWalletCredit ? { use_wallet_credit: true } : {}),
			});

			toast.success(
				'🎉 Booking confirmed! Your study space is reserved.',
			);
			setValue('seatId', null);
			setValue('useWalletCredit', false);
			setJustBooked(true);
			setAvailabilityRevision((revision) => revision + 1);
			await loadUserData();
		} catch (error: any) {
			const msg =
				error.response?.data?.message ||
				error.response?.data?.error ||
				error.message ||
				'Booking failed due to a seat conflict.';
			toast.error(msg);
			if (error.response?.status === 409) {
				setAvailabilityRevision((revision) => revision + 1);
				await loadUserData();
			}
		}
	};

	const openSeatChange = async (subscription: Subscription) => {
		setSeatChangeTarget(subscription);
		setSeatChangeOptions([]);
		setLoadingSeatChangeOptions(true);
		try {
			const today = localTodayKey();
			const startDate =
				dateKey(subscription.start_date) > today
					? dateKey(subscription.start_date)
					: today;
			const endDate = dateKey(subscription.end_date);
			if (endDate < startDate)
				throw new Error(
					'This subscription has no remaining dates to change.',
				);
			const result = await api.get<{ seats: Seat[] }>(
				'/seats/availability',
				{
					params: {
						start_date: startDate,
						end_date: endDate,
						shift: subscription.shift,
					},
				},
			);
			setSeatChangeOptions(
				result.seats.filter(
					(seat) =>
						seat.id !== subscription.seat_id && seat.is_operational,
				),
			);
		} catch (error: any) {
			toast.error(
				error.response?.data?.message ||
					error.response?.data?.error ||
					error.message ||
					'Could not load available cubicles.',
			);
		} finally {
			setLoadingSeatChangeOptions(false);
		}
	};

	const changeStudentSeat = async (newSeatId: number) => {
		if (!seatChangeTarget) return;
		setChangingSeat(true);
		try {
			await api.post(`/bookings/${seatChangeTarget.id}/change-seat`, {
				new_seat_id: newSeatId,
			});
			toast.success(
				'Cubicle changed for the remaining subscription dates.',
			);
			setSeatChangeTarget(null);
			setAvailabilityRevision((revision) => revision + 1);
			await loadUserData();
		} catch (error: any) {
			toast.error(
				error.response?.data?.message ||
					error.response?.data?.error ||
					'Could not change cubicle.',
			);
		} finally {
			setChangingSeat(false);
		}
	};

	const handleRefundRequest = async () => {
		if (creditBalance <= 0) return;
		const amount = Number(creditBalance.toFixed(2));
		if (
			!window.confirm(
				`Request a cash refund of ${formatINR(amount)}? This will move the credit into a pending payout.`,
			)
		)
			return;
		try {
			await api.post('/wallet/redeem', { amount });
			toast.success(
				'Refund request submitted. Staff will process the payout.',
			);
			setValue('useWalletCredit', false);
			const [balanceResult, payoutResult] = await Promise.all([
				api.get<{ credit_balance: number | string }>('/wallet/balance'),
				api.get<{
					payouts: Array<
						Omit<WalletTransaction, 'type'> & {
							type?: WalletTransaction['type'];
						}
					>;
				}>('/wallet/payouts'),
			]);
			setCreditBalance(Number(balanceResult.credit_balance || 0));
			setWalletTransactions(
				payoutResult.payouts.map((item) => ({
					...item,
					type: 'refund_payout',
				})),
			);
		} catch (error: any) {
			toast.error(
				error.response?.data?.message ||
					error.response?.data?.error ||
					'Could not request a refund.',
			);
		}
	};

	const onSubmitMaintenance = async (values: MaintenanceFormValues) => {
		if (!currentSubscription) return;
		try {
			await api.post('/maintenance', {
				seat_id: currentSubscription.seat_id,
				issue_description: values.issue_description.trim(),
			});
			toast.success('Cubicle issue reported to library staff.');
			maintenanceForm.reset();
			setMaintenanceOpen(false);
		} catch (error: any) {
			toast.error(
				error.response?.data?.message ||
					error.response?.data?.error ||
					'Could not submit the maintenance report.',
			);
		}
	};

	const pastBookingColumns = useMemo<DataTableColumn<Subscription>[]>(
		() => [
			{
				key: 'seat_identifier',
				header: 'Cubicle',
				sortable: true,
				sortAccessor: (b) => getCubicleNumber(b.seat_identifier),
				cellClassName: 'font-semibold text-indigo-600 dark:text-indigo-400',
				render: (b) => b.seat_identifier,
			},
			{
				key: 'plan_name',
				header: 'Plan',
				sortable: true,
				sortAccessor: (b) => b.plan_name,
				render: (b) => b.plan_name,
			},
			{
				key: 'shift',
				header: 'Shift',
				sortable: true,
				sortAccessor: (b) => b.shift,
				cellClassName: 'capitalize',
				render: (b) => b.shift.replace('_', ' '),
			},
			{
				key: 'start_date',
				header: 'Dates',
				sortable: true,
				sortAccessor: (b) => b.start_date,
				render: (b) =>
					`${format(parseISO(b.start_date), 'MMM d')} – ${format(parseISO(b.end_date), 'MMM d, yyyy')}`,
			},
			{
				key: 'amount_paid',
				header: 'Paid',
				sortable: true,
				sortAccessor: (b) => Number(b.amount_paid ?? b.price ?? 0),
				render: (b) => formatINR(b.amount_paid ?? b.price),
			},
			{
				key: 'payment_status',
				header: 'Status',
				sortable: true,
				sortAccessor: (b) => b.payment_status,
				render: (b) => (
					<Badge variant='outline' className='text-[10px]'>
						{b.payment_status}
					</Badge>
				),
			},
		],
		[],
	);

	const walletTxColumns = useMemo<DataTableColumn<WalletTransaction>[]>(
		() => [
			{
				key: 'type',
				header: 'Type',
				sortable: true,
				sortAccessor: (tx) => tx.type,
				cellClassName: 'font-medium capitalize',
				render: (tx) => tx.type.replace('_', ' '),
			},
			{
				key: 'description',
				header: 'Details',
				sortable: true,
				sortAccessor: (tx) => tx.description || tx.status,
				cellClassName: 'max-w-xs whitespace-normal text-xs text-muted-foreground',
				render: (tx) => tx.description || tx.status,
			},
			{
				key: 'status',
				header: 'Status',
				sortable: true,
				sortAccessor: (tx) => tx.status,
				cellClassName: 'capitalize text-xs',
				render: (tx) => tx.status.replace('_', ' '),
			},
			{
				key: 'amount',
				header: 'Amount',
				sortable: true,
				sortAccessor: (tx) => Number(tx.amount || 0),
				cellClassName: 'font-semibold',
				render: (tx) => formatINR(tx.amount),
			},
		],
		[],
	);

	if (
		authLoading ||
		!user ||
		user.role === 'admin' ||
		user.role === 'manager'
	) {
		return (
			<div className='flex min-h-[50vh] flex-1 items-center justify-center'>
				<Loader2 className='h-8 w-8 animate-spin text-indigo-600' />
			</div>
		);
	}

	return (
		<div className='flex flex-1 flex-col bg-slate-50 dark:bg-slate-950'>
			<main className='container mx-auto w-full flex-1 px-4 py-8 max-w-7xl space-y-8'>
				{/* Welcome Banner */}
				<div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b pb-6'>
					<div>
						<h1 className='text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white'>
							Student Workspace
						</h1>
						<p className='text-sm text-slate-500 dark:text-slate-400 mt-1'>
							Reserve your dedicated study cubicle with quiet
							amenities and flexible shifts
						</p>
					</div>
					<div className='flex items-center gap-2'>
						<span className='text-xs text-slate-500 font-medium'>
							Logged in as:
						</span>
						<Badge
							variant='outline'
							className='font-semibold text-indigo-600 bg-indigo-50 border-indigo-200'
						>
							{user?.name}
						</Badge>
					</div>
				</div>

				{/* Active Booking Card */}
				{loadingBookings ? (
					<div className='flex items-center justify-center p-8 bg-white dark:bg-slate-900 rounded-xl border'>
						<Loader2 className='h-6 w-6 animate-spin text-indigo-600 mr-2' />
						<span className='text-sm text-slate-500'>
							Checking your active reservations...
						</span>
					</div>
				) : currentSubscriptions.length > 0 ? (
					<div className='space-y-4'>
						{currentSubscriptions.map((activeBooking) => (
							<Card
								key={activeBooking.id}
								className='border-indigo-200 bg-gradient-to-br from-indigo-50/70 to-white dark:from-indigo-950/20 dark:to-slate-900 shadow-md'
							>
								<CardHeader className='pb-3'>
									<div className='flex items-center justify-between'>
										<div className='flex items-center gap-2'>
											<span className='flex h-3 w-3 rounded-full bg-emerald-500 animate-pulse' />
											<CardTitle className='text-lg font-bold text-slate-900 dark:text-white'>
												Current Active Subscription
											</CardTitle>
										</div>
										<Badge className='bg-emerald-600 text-white font-medium text-xs'>
											Active & Confirmed
										</Badge>
									</div>
									<CardDescription>
										Your confirmed subscription for today.
									</CardDescription>
								</CardHeader>
								<CardContent>
									<div className='grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-indigo-100 dark:border-indigo-900/50'>
										<div className='space-y-1'>
											<span className='text-xs font-medium text-slate-500'>
												Reserved Cubicle
											</span>
											<div className='flex items-center gap-2 text-xl font-bold text-indigo-700 dark:text-indigo-400'>
												<Armchair className='h-5 w-5' />
												<span>
													{
														activeBooking.seat_identifier
													}
												</span>
											</div>
										</div>
										<div className='space-y-1'>
											<span className='text-xs font-medium text-slate-500'>
												Shift
											</span>
											<div className='flex items-center gap-1.5 text-sm font-semibold capitalize text-slate-800 dark:text-slate-200'>
												<Clock className='h-4 w-4 text-slate-400' />
												<span>
													{activeBooking.shift.replace(
														'_',
														' ',
													)}
												</span>
											</div>
										</div>
										<div className='space-y-1'>
											<span className='text-xs font-medium text-slate-500'>
												Duration
											</span>
											<div className='flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-200'>
												<CalendarDays className='h-4 w-4 text-slate-400' />
												<span>
													{format(
														parseISO(
															activeBooking.start_date,
														),
														'MMM d',
													)}{' '}
													–{' '}
													{format(
														parseISO(
															activeBooking.end_date,
														),
														'MMM d, yyyy',
													)}
												</span>
											</div>
										</div>
										<div className='space-y-1'>
											<span className='text-xs font-medium text-slate-500'>
												Plan & Amount
											</span>
											<div className='text-sm font-semibold text-slate-800 dark:text-slate-200'>
												{activeBooking.plan_name} (₹
												{activeBooking.price})
											</div>
										</div>
									</div>
								</CardContent>
								<CardFooter>
									<Button
										type='button'
										variant='outline'
										onClick={() =>
											void openSeatChange(activeBooking)
										}
										className='gap-2'
									>
										<Armchair className='h-4 w-4' /> Change
										Seat
									</Button>
									<Button
										type='button'
										variant='outline'
										onClick={() => setMaintenanceOpen(true)}
										className='gap-2'
									>
										<Wrench className='h-4 w-4' /> Report
										Cubicle Issue
									</Button>
								</CardFooter>
							</Card>
						))}
					</div>
				) : (
					<div className='flex items-center gap-3 p-4 rounded-xl border border-dashed border-slate-300 bg-white dark:bg-slate-900 dark:border-slate-800'>
						<Sparkles className='h-5 w-5 text-indigo-600 flex-shrink-0' />
						<div className='text-sm text-slate-600 dark:text-slate-300'>
							<span className='font-semibold text-slate-900 dark:text-white'>
								No active subscription.
							</span>{' '}
							Choose your dates, shift, and preferred cubicle
							below to book your study desk.
						</div>
					</div>
				)}

				{upcomingBookings.length > 0 && (
					<section
						className='space-y-4'
						aria-labelledby='upcoming-subscriptions-title'
					>
						<div>
							<h2
								id='upcoming-subscriptions-title'
								className='text-xl font-bold'
							>
								Upcoming Subscriptions
							</h2>
							<p className='text-sm text-muted-foreground'>
								Confirmed bookings sorted by start date.
							</p>
						</div>
						<div className='grid gap-4 lg:grid-cols-2'>
							{upcomingBookings.map((booking) => {
								const daysUntil = Math.max(
									0,
									Math.round(
										(new Date(
											`${dateKey(booking.start_date)}T00:00:00`,
										).getTime() -
											new Date(
												`${localTodayKey()}T00:00:00`,
											).getTime()) /
											86400000,
									),
								);
								return (
									<Card
										key={booking.id}
										className='border-sky-200 dark:border-sky-900'
									>
										<CardHeader className='pb-3'>
											<div className='flex items-start justify-between gap-3'>
												<div>
													<CardTitle className='text-base'>
														{booking.plan_name}
													</CardTitle>
													<CardDescription>
														{
															booking.seat_identifier
														}{' '}
														·{' '}
														{shiftLabel(
															booking.shift,
														)}
													</CardDescription>
												</div>
												<Badge variant='secondary'>
													Starts in {daysUntil}{' '}
													{daysUntil === 1
														? 'day'
														: 'days'}
												</Badge>
											</div>
										</CardHeader>
										<CardContent className='text-sm'>
											<p>
												{format(
													parseISO(
														booking.start_date,
													),
													'MMM d, yyyy',
												)}{' '}
												–{' '}
												{format(
													parseISO(booking.end_date),
													'MMM d, yyyy',
												)}
											</p>
										</CardContent>
										<CardFooter>
											<Button
												type='button'
												variant='outline'
												onClick={() =>
													void openSeatChange(booking)
												}
											>
												Change Seat
											</Button>
										</CardFooter>
									</Card>
								);
							})}
						</div>
					</section>
				)}

				<div className='grid gap-6 lg:grid-cols-2'>
					<Card>
						<CardHeader className='pb-3'>
							<CardTitle className='flex items-center gap-2 text-lg'>
								<WalletCards className='h-5 w-5 text-primary' />
								Wallet & refunds
							</CardTitle>
							<CardDescription>
								Available credit and recent wallet activity.
							</CardDescription>
						</CardHeader>
						<CardContent className='space-y-4'>
							<div className='flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted/60 p-4'>
								<div>
									<p className='text-xs text-muted-foreground'>
										Available credit
									</p>
									<p className='text-2xl font-bold text-foreground'>
										{formatINR(creditBalance)}
									</p>
								</div>
								{creditBalance > 0 && (
									<Button
										type='button'
										variant='outline'
										onClick={handleRefundRequest}
									>
										Request Refund / Cash Out
									</Button>
								)}
							</div>
							<div>
								<h2 className='mb-2 text-sm font-semibold'>
									Wallet ledger
								</h2>
								<DataTable
									data={walletTransactions}
									columns={walletTxColumns}
									getRowKey={(transaction) => transaction.id}
									defaultPageSize={10}
									maxHeightClassName='max-h-[320px]'
									emptyText='No wallet transactions to show.'
								/>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader className='pb-3'>
							<CardTitle className='flex items-center gap-2 text-lg'>
								<Megaphone className='h-5 w-5 text-primary' />
								Library Notices
							</CardTitle>
							<CardDescription>
								General announcements and notices addressed to
								you.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className='max-h-[360px] overflow-y-auto pr-1'>
								{notices.length ? (
									<ul className='space-y-3'>
										{notices.map((notice) => (
											<li
												key={notice.id}
												className='rounded-lg border p-3'
											>
												<div className='mb-1 flex flex-wrap items-center justify-between gap-2'>
													<h2 className='font-semibold'>
														{notice.title}
													</h2>
													<Badge
														variant={
															notice.target_user_id ===
															user.id
																? 'default'
																: 'secondary'
														}
													>
														{notice.target_user_id ===
														user.id
															? 'Personal notice'
															: 'Library announcement'}
													</Badge>
												</div>
												<p className='whitespace-pre-wrap text-sm text-muted-foreground'>
													{notice.content}
												</p>
											</li>
										))}
									</ul>
								) : (
									<p className='text-sm text-muted-foreground'>
										There are no notices right now.
									</p>
								)}
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Seat Booking Interface */}
				<Form {...bookingForm}>
					<form onSubmit={handleSubmit(handleBookSeat)}>
						<div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
							{/* Left Column: Filters & Plan Selection */}
							<div className='space-y-6'>
								<Card className='shadow-sm'>
									<CardHeader>
										<CardTitle className='text-lg flex items-center gap-2'>
											<Layers className='h-5 w-5 text-indigo-600' />
											<span>1. Choose Plan & Timing</span>
										</CardTitle>
										<CardDescription>
											Select your duration plan, time
											shift, and reservation dates
										</CardDescription>
									</CardHeader>

									<CardContent className='space-y-5'>
										<fieldset className='space-y-2'>
											<legend className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
												Duration
											</legend>
											<div className='grid grid-cols-3 gap-2'>
												{DURATIONS.map(({ value, label }) => {
													const tierPlans = pricingPlans.filter((plan) => plan.duration_type === value);
													const offeredPlans = value === 'daily'
														? tierPlans.filter((plan) => plan.shift_type === 'full')
														: tierPlans;
													const startingPrice = Math.min(...offeredPlans.map((plan) => Number(plan.price)));
													return (
														<button
															key={value}
															type='button'
															aria-pressed={selectedDuration === value}
															disabled={!offeredPlans.length}
															onClick={() => changeDuration(value)}
															className={optionClass(selectedDuration === value)}
														>
															<span className='font-medium'>{label}</span>
															<span>{offeredPlans.length
																? (value === 'daily' ? formatINR(startingPrice) : 'From ' + formatINR(startingPrice))
																: 'Unavailable'}</span>
														</button>
													);
												})}
											</div>
										</fieldset>

										<fieldset className='space-y-2'>
											<legend className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
												Daily Time Shift
											</legend>
											<div className='grid grid-cols-3 gap-2'>
												{SHIFTS.map(({ value, label }) => {
													const allowed = selectedDuration !== 'daily' || value === 'full';
													const plan = allowed ? durationPlans.find((item) => item.shift_type === value) : undefined;
													return (
														<button
															key={value}
															type='button'
															aria-pressed={shift === value}
															disabled={!plan}
															onClick={() => {
														if (value !== shift) changePlanSelection(selectedDuration, value);
													}}
															className={optionClass(shift === value)}
														>
															<span className='font-medium'>{label}</span>
															{plan ? (
																<>
																	<span className='text-[10px]'>{plan.start_time && plan.end_time
																		? plan.start_time + ' – ' + plan.end_time
																		: 'Hours unavailable'}</span>
																	<span>{formatINR(plan.price)}</span>
																</>
															) : <span>Unavailable</span>}
														</button>
													);
												})}
											</div>
											{selectedDuration === 'daily' && (
												<p className='text-xs text-muted-foreground'>Daily passes are Full Day only</p>
											)}
										</fieldset>

										<div className='grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-3'>
											<FormField
												control={control}
												name='startDate'
												rules={{ required: 'Please select a start date.' }}
												render={({ field }) => (
													<FormItem>
														<FormLabel className='text-xs leading-4'>Start Date</FormLabel>
														<FormControl>
															<DatePicker
																date={field.value}
																setDate={(nextDate) => {
																	setJustBooked(false);
																	field.onChange(nextDate);
																}}
																minDate={todayStr ? new Date(todayStr + 'T00:00:00') : undefined}
																disabled={(date) => closedDateKeys.has(format(date, 'yyyy-MM-dd'))}
																modifiers={{ closed: closedDates }}
																modifiersClassNames={{
																	closed: 'bg-destructive/15 text-destructive font-semibold line-through opacity-100 hover:bg-destructive/20',
																}}
																footer={<span className='mt-3 flex items-center gap-2 text-xs text-muted-foreground'><span aria-hidden='true' className='size-2 rounded-full bg-destructive' />Red = Library Closed</span>}
																label='Start date'
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>
											<div className='space-y-2'>
												<p id='booking-end-date-label' className='text-xs leading-4 font-medium'>End Date</p>
												<ReadOnlyDate date={endDate} labelledBy='booking-end-date-label' />
											</div>
										</div>
										{startsOnClosure ? (
											<p role='alert' className='text-xs text-destructive'>The library is closed on this date. Choose another start date.</p>
										) : currentAvailability?.error ? (
											<p role='alert' className='text-xs text-destructive'>{currentAvailability.error}</p>
										) : endDate && closedDaysSkipped > 0 && (
											<p className='text-xs text-muted-foreground'>
												Extended by {closedDaysSkipped} {closedDaysSkipped === 1 ? 'day' : 'days'} to account for scheduled library closures — {activeDays} active study {activeDays === 1 ? 'day' : 'days'} included.
											</p>
										)}

										{creditBalance > 0 && (
											<FormField
												control={control}
												name='useWalletCredit'
												render={({ field }) => (
													<FormItem className='flex items-start gap-3 rounded-lg border p-3'>
														<FormControl>
															<input
																type='checkbox'
																checked={
																	field.value
																}
																onChange={(
																	event,
																) =>
																	field.onChange(
																		event
																			.target
																			.checked,
																	)
																}
																className='mt-1 size-4 accent-primary'
															/>
														</FormControl>
														<div>
															<FormLabel className='text-sm font-medium'>
																Use Wallet
																Credit
															</FormLabel>
															<p className='text-xs text-muted-foreground'>
																Apply up to{' '}
																{formatINR(
																	creditBalance,
																)}{' '}
																at checkout.
															</p>
														</div>
													</FormItem>
												)}
											/>
										)}

										{/* Pricing Summary */}
										{selectedPlan && (
											<div className='p-3.5 rounded-xl bg-slate-100 dark:bg-slate-900 border space-y-1.5'>
												<div className='flex items-center justify-between text-xs text-slate-500'>
													<span>Selected Tier:</span>
													<span className='font-semibold text-slate-800 dark:text-slate-200'>
														{selectedPlan.name}
													</span>
												</div>
												<div className='flex items-center justify-between text-sm font-bold text-slate-900 dark:text-white pt-1 border-t border-slate-200 dark:border-slate-800'>
													<span>
														Total Subscription Fee:
													</span>
													<span className='text-indigo-600 text-base'>
														{formatINR(
															selectedPlan.price,
														)}
													</span>
												</div>
												{useWalletCredit &&
													creditBalance > 0 && (
														<>
															<div className='flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-300'>
																<span>
																	Wallet
																	credit
																	applied:
																</span>
																<span>
																	−
																	{formatINR(
																		Math.min(
																			Number(
																				selectedPlan.price,
																			),
																			creditBalance,
																		),
																	)}
																</span>
															</div>
															<div className='flex items-center justify-between text-sm font-bold'>
																<span>
																	Payable:
																</span>
																<span>
																	{formatINR(
																		Math.max(
																			0,
																			Number(
																				selectedPlan.price,
																			) -
																				creditBalance,
																		),
																	)}
																</span>
															</div>
														</>
													)}
											</div>
										)}
									</CardContent>
								</Card>

								{/* Booking Confirmation Box */}
								<Card className='shadow-sm'>
									<CardHeader className='pb-3'>
										<CardTitle className='text-base font-semibold'>
											Booking Summary
										</CardTitle>
									</CardHeader>
									<CardContent className='space-y-3 text-sm'>
										<FormField
											control={control}
											name='seatId'
											rules={{
												required:
													'Please select an available cubicle.',
											}}
											render={({ field }) => (
												<FormItem>
													<FormControl>
														<div className='flex justify-between items-center py-1 border-b text-xs'>
															<span className='text-slate-500'>
																Selected Cubicle
															</span>
															<span className='font-bold text-indigo-600'>
																{field.value
																	? availableSeats.find(
																			(
																				s,
																			) =>
																				s.id ===
																				field.value,
																		)
																			?.seat_identifier ||
																		'Selected'
																	: 'None selected'}
															</span>
														</div>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>
										<div className='flex justify-between items-center py-1 border-b text-xs'>
											<span className='text-slate-500'>
												Shift
											</span>
											<span className='font-medium capitalize'>
												{shiftLabel(shift)}
											</span>
										</div>
										<div className='flex justify-between items-center py-1 border-b text-xs'>
											<span className='text-slate-500'>
												Reservation Dates
											</span>
											<span className='font-medium'>
												{startDate
													? format(startDate, 'MMM d')
													: '-'}{' '}
												to{' '}
												{endDate
													? format(
															endDate,
															'MMM d, yyyy',
														)
													: '-'}
											</span>
										</div>
									</CardContent>
									<CardFooter className='flex-col items-stretch gap-3'>
										{visibleBookingOverlap && (
											<div
												role={bookingBlocked ? 'alert' : 'status'}
												className={bookingBlocked
													? 'rounded-lg border border-destructive/35 bg-destructive/10 p-3 text-sm text-destructive'
													: 'rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-100'}
											>
												<p className='font-semibold'>
													{bookingBlocked ? 'Booking conflict' : 'Daily Full Day overlap'}
													{' · '}{format(parseISO(visibleBookingOverlap.date), 'MMM d, yyyy')}
												</p>
												<p className='mt-1'>{visibleBookingOverlap.message}</p>
												<ul className='mt-2 list-disc space-y-1 pl-4'>
													{visibleBookingOverlap.passes.map((pass) => (
														<li key={pass.id}>
															Cubicle {pass.seat_identifier} · {shiftLabel(pass.shift)}
															{' · '}{format(parseISO(dateKey(pass.start_date)), 'MMM d, yyyy')}
															{' – '}{format(parseISO(dateKey(pass.end_date)), 'MMM d, yyyy')}
														</li>
													))}
												</ul>
											</div>
										)}
										<Button
											type='submit'
											disabled={
												!selectedSeatId ||
												!selectedPlan ||
												loadingSeats ||
												loadingBookings ||
												bookingBlocked ||
												bookingSubmitting
											}
											className='w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold h-11'
										>
											{bookingSubmitting ? (
												<>
													<Loader2 className='mr-2 h-4 w-4 animate-spin' />
													Securing Cubicle...
												</>
											) : (
												<>
													<CheckCircle2 className='mr-2 h-4 w-4' />
													Confirm & Reserve Seat
												</>
											)}
										</Button>
									</CardFooter>
								</Card>
							</div>

							{/* Right Column: Visual Seating Grid (20 cubicles) */}
							<div className='lg:col-span-2 space-y-4'>
								<Card className='shadow-sm'>
									<CardHeader className='flex flex-row items-center justify-between pb-4'>
										<div>
											<CardTitle className='text-lg flex items-center gap-2'>
												<Armchair className='h-5 w-5 text-indigo-600' />
												<span>
													2. Select an Available
													Cubicle
												</span>
											</CardTitle>
											<CardDescription>
												Real-time spatial floor map of
												our {totalCubicles} dedicated study desks
											</CardDescription>
										</div>

										<div className='flex items-center gap-3 text-xs'>
											<div className='flex items-center gap-1.5'>
												<div className='h-3 w-3 rounded-full bg-emerald-500' />
												<span className='text-slate-600 dark:text-slate-300'>
													Available
												</span>
											</div>
											<div className='flex items-center gap-1.5'>
												<div className='h-3 w-3 rounded-full bg-rose-400' />
												<span className='text-slate-600 dark:text-slate-300'>
													Unavailable
												</span>
											</div>
											{seatDirectory.some(
												(seat) => !seat.is_operational,
											) && (
												<div className='flex items-center gap-1.5'>
													<div className='h-3 w-3 rounded-full bg-amber-500' />
													<span className='text-slate-600 dark:text-slate-300'>
														Offline
													</span>
												</div>
											)}
											<div className='flex items-center gap-1.5'>
												<div className='h-3 w-3 rounded-full bg-indigo-600' />
												<span className='text-slate-600 dark:text-slate-300'>
													Selected
												</span>
											</div>
										</div>
									</CardHeader>

									<CardContent className='space-y-4'>
										{totalCubicles > 30 && (
											<div className='flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-muted/30 p-3'>
												<div className='flex flex-wrap items-center gap-1.5'>
													<Button
														type='button'
														size='sm'
														variant={!activeRangeBlock ? 'default' : 'outline'}
														onClick={() => setSeatRangeFilter('all')}
													>
														All
													</Button>
													{seatRangeBlocks.map((block) => (
														<Button
															key={block.id}
															type='button'
															size='sm'
															variant={
																activeRangeBlock?.id === block.id
																	? 'default'
																	: 'outline'
															}
															onClick={() => setSeatRangeFilter(block.id)}
														>
															{block.label}
														</Button>
													))}
												</div>
												<Button
													type='button'
													size='sm'
													variant={effectiveAvailableOnly ? 'default' : 'outline'}
													aria-pressed={effectiveAvailableOnly}
													onClick={() =>
														setAvailableOnlyFilter((prev) => !prev)
													}
												>
													Available Only
												</Button>
											</div>
										)}

										{/* Seating Layout Grid */}
										<div className='rounded-2xl border bg-slate-100/70 p-6 dark:bg-slate-900/50'>
											<div className='mb-4 text-center'>
												<span className='text-xs font-semibold uppercase tracking-wider text-slate-400'>
													Quiet Study Zone (Desk
													Cubicles {allSeatIdentifiers[0] ?? 'C1'} –{' '}
													{allSeatIdentifiers[allSeatIdentifiers.length - 1] ?? 'C20'})
												</span>
											</div>

											{loadingSeats ? (
												<div className='flex flex-col items-center justify-center py-16 gap-3'>
													<Loader2 className='h-8 w-8 animate-spin text-indigo-600' />
													<span className='text-sm text-slate-500'>
														Checking seat
														availability for
														selected dates...
													</span>
												</div>
											) : visibleSeatIdentifiers.length === 0 ? (
												<p className='py-12 text-center text-sm text-muted-foreground'>
													No cubicles match the current range or availability filter.
												</p>
											) : (
												<div className='max-h-[400px] overflow-y-auto pr-1'>
													<div className='grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-10 gap-2'>
														{visibleSeatIdentifiers.map(
															(identifier) => {
																const seat =
																	availableSeatMap.get(
																		identifier,
																	);
																const directorySeat =
																	seatDirectoryByName.get(
																		identifier,
																	);
																const isNonOperational =
																	directorySeat
																		? !directorySeat.is_operational
																		: false;
																const isAvailable =
																	Boolean(seat) &&
																	!isNonOperational;
																const isSelected =
																	seat &&
																	selectedSeatId ===
																		seat.id;

																return (
																	<button
																		key={
																			identifier
																		}
																		type='button'
																		disabled={
																			!isAvailable
																		}
																		onClick={() => {
																			if (
																				seat
																			) {
																				setJustBooked(false);
																				setValue(
																					'seatId',
																					seat.id,
																					{
																						shouldValidate: true,
																					},
																				);
																			}
																		}}
																		className={`relative flex flex-col items-center justify-center gap-0.5 rounded-lg border p-2 text-center transition-all ${
																			isSelected
																				? 'bg-indigo-600 text-white border-indigo-600 shadow-sm z-10'
																				: isNonOperational
																					? 'bg-amber-50 border-amber-300 text-amber-800 cursor-not-allowed dark:bg-amber-950/30 dark:border-amber-900 dark:text-amber-300'
																					: isAvailable
																						? 'bg-white hover:border-indigo-400 hover:shadow-xs text-slate-800 border-emerald-300 dark:bg-slate-800 dark:text-white dark:border-emerald-800'
																						: 'bg-rose-50 border-rose-200 text-rose-500 cursor-not-allowed dark:bg-rose-950/20 dark:border-rose-900/70 dark:text-rose-300'
																		}`}
																	>
																		<span className='font-bold text-xs sm:text-sm leading-tight tracking-tight'>
																			{
																				identifier
																			}
																		</span>
																		<span className='inline-flex items-center gap-1 text-[10px] font-medium leading-none'>
																			<span
																				className={`size-1.5 rounded-full ${
																					isSelected
																						? 'bg-white'
																						: isNonOperational
																							? 'bg-amber-500'
																							: isAvailable
																								? 'bg-emerald-500'
																								: 'bg-rose-400'
																				}`}
																			/>
																			{isSelected
																				? 'Chosen'
																				: isNonOperational
																					? 'Offline'
																					: isAvailable
																						? 'Free'
																						: 'Booked'}
																		</span>
																	</button>
																);
															},
														)}
													</div>
												</div>
											)}

											<div className='mt-6 flex items-center justify-between text-xs text-slate-500 pt-4 border-t border-slate-200 dark:border-slate-800'>
												<span>
													Showing{' '}
													{availableSeats.length} of{' '}
													{totalCubicles} cubicles available for{' '}
													<strong>
														{shift.replace(
															'_',
															' ',
														)}
													</strong>{' '}
													shift
												</span>
												<span className='italic'>
													Collision detection active
												</span>
											</div>
										</div>
									</CardContent>
								</Card>

								{/* Past Bookings Table */}
								{pastBookings.length > 0 && (
									<Card className='shadow-sm'>
										<CardHeader>
											<CardTitle className='text-base'>
												Subscription History
											</CardTitle>
											<CardDescription>
												Previous bookings and expired
												subscriptions
											</CardDescription>
										</CardHeader>
										<CardContent>
											<DataTable
												data={pastBookings}
												columns={pastBookingColumns}
												getRowKey={(b) => b.id}
												defaultPageSize={10}
												maxHeightClassName='max-h-[380px]'
												emptyText='No past subscriptions.'
											/>
										</CardContent>
									</Card>
								)}
							</div>
						</div>
					</form>
				</Form>
			</main>
			{maintenanceOpen && currentSubscription && (
				<div
					className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'
					onMouseDown={(event) => {
						if (event.target === event.currentTarget)
							setMaintenanceOpen(false);
					}}
				>
					<section
						role='dialog'
						aria-modal='true'
						aria-labelledby='maintenance-title'
						className='w-full max-w-lg rounded-xl bg-background shadow-xl'
					>
						<div className='flex items-start justify-between gap-4 border-b p-5'>
							<div>
								<h2
									id='maintenance-title'
									className='text-lg font-semibold'
								>
									Report a cubicle issue
								</h2>
								<p className='mt-1 text-sm text-muted-foreground'>
									Staff will review the issue for{' '}
									{currentSubscription.seat_identifier}.
								</p>
							</div>
							<Button
								type='button'
								variant='ghost'
								size='icon'
								aria-label='Close report form'
								onClick={() => setMaintenanceOpen(false)}
							>
								<X className='h-4 w-4' />
							</Button>
						</div>
						<Form {...maintenanceForm}>
							<form
								onSubmit={maintenanceForm.handleSubmit(
									onSubmitMaintenance,
								)}
							>
								<div className='p-5'>
									<FormField
										control={maintenanceForm.control}
										name='issue_description'
										rules={{
											required: 'Describe the issue.',
											minLength: {
												value: 5,
												message:
													'Please provide at least 5 characters.',
											},
										}}
										render={({ field }) => (
											<FormItem>
												<FormLabel>
													Issue description
												</FormLabel>
												<FormControl>
													<textarea
														{...field}
														rows={5}
														placeholder='Tell us what needs attention…'
														className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
								</div>
								<div className='flex justify-end gap-2 border-t bg-muted/50 p-4'>
									<Button
										type='button'
										variant='outline'
										onClick={() =>
											setMaintenanceOpen(false)
										}
									>
										Cancel
									</Button>
									<Button
										type='submit'
										disabled={
											maintenanceForm.formState
												.isSubmitting
										}
									>
										{maintenanceForm.formState.isSubmitting
											? 'Sending…'
											: 'Submit report'}
									</Button>
								</div>
							</form>
						</Form>
					</section>
				</div>
			)}
			{seatChangeTarget && (
				<div
					className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'
					onMouseDown={(event) => {
						if (event.target === event.currentTarget)
							setSeatChangeTarget(null);
					}}
				>
					<section
						role='dialog'
						aria-modal='true'
						aria-labelledby='change-seat-title'
						className='max-h-[85vh] w-full max-w-lg overflow-auto rounded-xl border bg-background shadow-xl'
					>
						<div className='flex items-start justify-between gap-4 border-b p-5'>
							<div>
								<h2
									id='change-seat-title'
									className='text-lg font-semibold'
								>
									Change cubicle
								</h2>
								<p className='mt-1 text-sm text-muted-foreground'>
									Choose an operational cubicle available for{' '}
									{dateKey(seatChangeTarget.start_date) >
									localTodayKey()
										? dateKey(seatChangeTarget.start_date)
										: localTodayKey()}{' '}
									through {dateKey(seatChangeTarget.end_date)}{' '}
									({shiftLabel(seatChangeTarget.shift)}).
								</p>
							</div>
							<Button
								type='button'
								variant='ghost'
								size='icon'
								aria-label='Close change cubicle dialog'
								onClick={() => setSeatChangeTarget(null)}
							>
								<X className='h-4 w-4' />
							</Button>
						</div>
						<div className='space-y-3 p-5'>
							{loadingSeatChangeOptions ? (
								<div className='flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground'>
									<Loader2 className='h-4 w-4 animate-spin' />
									Finding available cubicles…
								</div>
							) : seatChangeOptions.length ? (
								seatChangeOptions.map((seat) => (
									<div
										key={seat.id}
										className='flex items-center justify-between gap-3 rounded-lg border p-3'
									>
										<div>
											<p className='font-semibold'>
												{seat.seat_identifier}
											</p>
											<p className='text-xs text-muted-foreground'>
												Operational and conflict-free
												for the remaining dates
											</p>
										</div>
										<Button
											type='button'
											onClick={() =>
												void changeStudentSeat(seat.id)
											}
											disabled={changingSeat}
										>
											{changingSeat
												? 'Changing…'
												: 'Choose seat'}
										</Button>
									</div>
								))
							) : (
								<p className='py-6 text-center text-sm text-muted-foreground'>
									No other operational cubicles are available
									for this subscription.
								</p>
							)}
						</div>
					</section>
				</div>
			)}
		</div>
	);
}
