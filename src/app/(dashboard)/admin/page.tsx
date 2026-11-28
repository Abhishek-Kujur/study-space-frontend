'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { AxiosError } from 'axios';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
	DataTable,
	type DataTableColumn,
} from '@/components/ui/data-table';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@/components/ui/form';

type Role = 'admin' | 'manager' | 'student';
type Person = {
	id: number;
	name: string;
	email: string;
	role: Role;
	status: string;
	credit_balance?: number;
	created_at?: string;
};
type SeatAllocation = {
	id: number;
	user_id: number;
	user_name: string;
	user_email: string;
	shift: 'full' | 'first_half' | 'second_half';
	start_date: string;
	end_date: string;
};
type Seat = {
	id: number;
	seat_identifier: string;
	is_operational: boolean;
	allocations: SeatAllocation[];
};
type Closure = { id: number; closure_date: string; reason: string };
type Booking = {
	id: number;
	user_name: string;
	user_email: string;
	seat_id: number;
	seat_identifier: string;
	plan_name: string;
	start_date: string;
	end_date: string;
	payment_status: string;
};
type Notice = {
	id: number;
	title: string;
	content: string;
	target_user_id: number | null;
	target_user_name?: string;
	created_at: string;
};
type Plan = {
	id: number;
	name: string;
	price: number;
	start_time: string;
	end_time: string;
	duration_type: string;
	shift_type: string;
};
type Maintenance = {
	id: number;
	seat_identifier: string;
	user_name: string;
	issue_description: string;
	status: string;
	created_at: string;
};
type Payout = {
	id: number;
	user_id: number;
	user_name?: string;
	user_email?: string;
	amount: number;
	status: string;
	created_at: string;
	description?: string;
};
type BookingHistory = {
	id: number;
	start_date: string;
	end_date: string;
	shift: string;
	payment_status: string;
	amount_paid: number;
	created_at: string;
	seat_identifier: string;
	plan_name: string;
};

const errorMessage = (error: unknown) =>
	(error as AxiosError<{ message?: string; error?: string }>).response?.data
		?.message ||
	(error as AxiosError<{ error?: string }>).response?.data?.error ||
	'The request failed. Please try again.';
const dateLabel = (value?: string) =>
	value ? new Date(value).toLocaleDateString() : '—';
const money = (value?: number | string) =>
	`₹${Number(value || 0).toLocaleString('en-IN')}`;
const localDateInput = () => {
	const date = new Date();
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};
const shiftLabel = (shift: SeatAllocation['shift']) =>
	({
		full: 'Full Day',
		first_half: '1st Half',
		second_half: '2nd Half',
	})[shift];
const shortDate = (value?: string) => {
	if (!value) return '—';
	const d = new Date(value);
	if (Number.isNaN(d.getTime())) return value;
	return d.toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		timeZone: 'UTC',
	});
};
const getCubicleNumber = (identifier: string) => {
	const parsed = Number.parseInt(identifier.replace(/^\D+/, ''), 10);
	return Number.isFinite(parsed) ? parsed : 0;
};
type SeatAvailabilityFilter = 'all' | 'available' | 'unbooked' | 'booked' | 'offline';
type SeatShiftFilter = 'any' | 'first_half' | 'second_half' | 'full';
type SeatStatusKey = 'offline' | 'unbooked' | 'half_open' | 'full';

function getSeatScheduleStatus(seat: Seat): SeatStatusKey {
	if (!seat.is_operational) return 'offline';
	if (seat.allocations.length === 0) return 'unbooked';
	const hasFull = seat.allocations.some((a) => a.shift === 'full');
	const hasFirst = seat.allocations.some((a) => a.shift === 'first_half');
	const hasSecond = seat.allocations.some((a) => a.shift === 'second_half');
	if (hasFull || (hasFirst && hasSecond)) return 'full';
	return 'half_open';
}

function matchesSeatAvailability(
	seat: Seat,
	filter: SeatAvailabilityFilter,
): boolean {
	if (filter === 'all') return true;
	const status = getSeatScheduleStatus(seat);
	if (filter === 'available') return seat.is_operational && status !== 'full';
	if (filter === 'unbooked') return seat.is_operational && seat.allocations.length === 0;
	if (filter === 'booked') return seat.is_operational && seat.allocations.length > 0;
	return !seat.is_operational;
}

function matchesSeatOpenShift(seat: Seat, filter: SeatShiftFilter): boolean {
	if (filter === 'any') return true;
	if (!seat.is_operational) return false;
	const hasFull = seat.allocations.some((a) => a.shift === 'full');
	const hasFirst = seat.allocations.some((a) => a.shift === 'first_half');
	const hasSecond = seat.allocations.some((a) => a.shift === 'second_half');
	if (filter === 'first_half') return !hasFull && !hasFirst;
	if (filter === 'second_half') return !hasFull && !hasSecond;
	return seat.allocations.length === 0;
}

export default function AdminPage() {
	const { user, loading } = useAuth();
	const router = useRouter();
	const isAdmin = user?.role === 'admin';
	const [tab, setTab] = useState('seats');
	const [students, setStudents] = useState<Person[]>([]);
	const [studentSearchInput, setStudentSearchInput] = useState('');
	const [debouncedStudentSearch, setDebouncedStudentSearch] = useState('');
	const [studentStatusFilter, setStudentStatusFilter] = useState<
		'all' | 'active' | 'inactive' | 'blacklisted'
	>('all');
	const [studentPage, setStudentPage] = useState(1);
	const [studentPageSize, setStudentPageSize] = useState(50);
	const [studentPagination, setStudentPagination] = useState({
		page: 1,
		limit: 50,
		total: 0,
		totalPages: 0,
	});
	const [loadingStudents, setLoadingStudents] = useState(false);
	const [staff, setStaff] = useState<Person[]>([]);
	const [selectedStudent, setSelectedStudent] = useState<Person | null>(null);
	const [studentHistory, setStudentHistory] = useState<BookingHistory[]>([]);
	const [closures, setClosures] = useState<Closure[]>([]);
	const [payouts, setPayouts] = useState<Payout[]>([]);
	const [seats, setSeats] = useState<Seat[]>([]);
	const [seatDate, setSeatDate] = useState(localDateInput);
	const [seatSearch, setSeatSearch] = useState('');
	const [seatSort, setSeatSort] = useState('number');
	const [seatViewMode, setSeatViewMode] = useState<'grid' | 'table'>('grid');
	const [seatRangeFilter, setSeatRangeFilter] = useState('all');
	const [seatAvailabilityFilter, setSeatAvailabilityFilter] =
		useState<SeatAvailabilityFilter>('all');
	const [seatShiftFilter, setSeatShiftFilter] =
		useState<SeatShiftFilter>('any');
	const [capacityInput, setCapacityInput] = useState('');
	const [updatingCapacity, setUpdatingCapacity] = useState(false);
	const [capacityWarning, setCapacityWarning] = useState<string | null>(null);
	const [loadingSeatAssignments, setLoadingSeatAssignments] = useState(false);
	const [bookings, setBookings] = useState<Booking[]>([]);
	const [maintenance, setMaintenance] = useState<Maintenance[]>([]);
	const [notices, setNotices] = useState<Notice[]>([]);
	const [noticeStudentQuery, setNoticeStudentQuery] = useState('');
	const [noticeStudentResults, setNoticeStudentResults] = useState<Person[]>([]);
	const [searchingNoticeStudents, setSearchingNoticeStudents] = useState(false);
	const [selectedNoticeStudent, setSelectedNoticeStudent] = useState<Person | null>(null);
	const [plans, setPlans] = useState<Plan[]>([]);
	const [planDrafts, setPlanDrafts] = useState<
		Record<number, { price: string; start_time: string; end_time: string }>
	>({});
	const [savingPlanId, setSavingPlanId] = useState<number | null>(null);
	const [busy, setBusy] = useState(false);
	const managerForm = useForm<{
		name: string;
		email: string;
		password: string;
	}>({ defaultValues: { name: '', email: '', password: '' } });
	const closureForm = useForm<{
		start_date: string;
		end_date: string;
		reason: string;
	}>({ defaultValues: { start_date: '', end_date: '', reason: '' } });
	const noticeForm = useForm<{
		title: string;
		content: string;
		target_user_id: string;
	}>({ defaultValues: { title: '', content: '', target_user_id: '' } });
	const reassignmentForm = useForm<{
		booking_id: string;
		new_seat_id: string;
	}>({ defaultValues: { booking_id: '', new_seat_id: '' } });

	useEffect(() => {
		if (!loading && !user) router.replace('/login');
		else if (!loading && user?.role === 'student')
			router.replace('/dashboard');
	}, [loading, user, router]);

	const load = useCallback(async () => {
		if (!user || user.role === 'student') return;
		setBusy(true);
		const requests: Promise<void>[] = [
			api
				.get<{ closures: Closure[] }>('/closures')
				.then((r) => setClosures(r.closures)),
			api
				.get<{ payouts: Payout[] }>('/wallet/payouts')
				.then((r) => setPayouts(r.payouts)),
			api
				.get<{ bookings: Booking[] }>('/bookings')
				.then((r) => setBookings(r.bookings)),
			api
				.get<{ maintenance_requests: Maintenance[] }>('/maintenance')
				.then((r) => setMaintenance(r.maintenance_requests)),
			api
				.get<{ notices: Notice[] }>('/notices')
				.then((r) => setNotices(r.notices)),
		];
		if (user.role === 'admin') {
			requests.push(
				api
					.get<{ users: Person[] }>('/users?role=staff')
					.then((r) => setStaff(r.users)),
			);
			requests.push(
				api
					.get<{ plans: Plan[] }>('/pricing-plans')
					.then((r) => setPlans(r.plans)),
			);
		}
		try {
			const results = await Promise.allSettled(requests);
			const failed = results.filter(
				(result) => result.status === 'rejected',
			);
			if (failed.length)
				toast.error('Some operations data could not be loaded.');
		} finally {
			setBusy(false);
		}
	}, [user]);

	useEffect(() => {
		void load();
	}, [load]);

	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedStudentSearch(studentSearchInput.trim());
			setStudentPage(1);
		}, 300);
		return () => clearTimeout(timer);
	}, [studentSearchInput]);

	const loadStudents = useCallback(async () => {
		if (!user || user.role === 'student') return;
		setLoadingStudents(true);
		try {
			const result = await api.get<{
				data: Person[];
				pagination: {
					page: number;
					limit: number;
					total: number;
					totalPages: number;
				};
			}>('/users', {
				params: {
					role: 'student',
					page: studentPage,
					limit: studentPageSize,
					...(debouncedStudentSearch
						? { search: debouncedStudentSearch }
						: {}),
					...(studentStatusFilter !== 'all'
						? { status: studentStatusFilter }
						: {}),
				},
			});
			setStudents(result.data);
			setStudentPagination(result.pagination);
		} catch (error) {
			toast.error(errorMessage(error));
		} finally {
			setLoadingStudents(false);
		}
	}, [user, studentPage, studentPageSize, debouncedStudentSearch, studentStatusFilter]);

	useEffect(() => {
		void loadStudents();
	}, [loadStudents]);

	useEffect(() => {
		if (!user || user.role === 'student') return;
		const query = noticeStudentQuery.trim();
		if (!query) {
			setNoticeStudentResults([]);
			setSearchingNoticeStudents(false);
			return;
		}
		const controller = new AbortController();
		setSearchingNoticeStudents(true);
		const timer = setTimeout(() => {
			void api
				.get<{ users: Person[] }>('/users', {
					params: { role: 'student', search: query, limit: 15 },
					signal: controller.signal,
				})
				.then((result) => {
					if (!controller.signal.aborted) {
						setNoticeStudentResults(result.users);
					}
				})
				.catch((error: unknown) => {
					if (!controller.signal.aborted) {
						toast.error(errorMessage(error));
					}
				})
				.finally(() => {
					if (!controller.signal.aborted) {
						setSearchingNoticeStudents(false);
					}
				});
		}, 300);

		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	}, [noticeStudentQuery, user]);

	const loadSeatAssignments = useCallback(async () => {
		if (!user || user.role === 'student' || !seatDate) return;
		setLoadingSeatAssignments(true);
		try {
			const result = await api.get<{ seats: Seat[] }>('/seats', {
				params: { date: seatDate, shift: 'all' },
			});
			setSeats(result.seats);
			setCapacityInput((prev) =>
				prev === '' ? String(result.seats.length) : prev,
			);
		} catch (error) {
			toast.error(errorMessage(error));
		} finally {
			setLoadingSeatAssignments(false);
		}
	}, [user, seatDate]);
	useEffect(() => {
		void loadSeatAssignments();
	}, [loadSeatAssignments]);

	const updateStatus = async (person: Person, status: string) => {
		try {
			await api.patch(`/users/${person.id}/status`, { status });
			toast.success(`Account marked ${status}.`);
			await Promise.all([load(), loadStudents()]);
		} catch (error) {
			toast.error(errorMessage(error));
		}
	};
	const deleteUser = async (person: Person) => {
		if (!window.confirm(`Soft-delete ${person.name}'s account?`)) return;
		try {
			await api.delete(`/users/${person.id}`);
			toast.success('Account deleted.');
			await Promise.all([load(), loadStudents()]);
		} catch (error) {
			toast.error(errorMessage(error));
		}
	};
	const showStudent = async (person: Person) => {
		setSelectedStudent(person);
		try {
			const [detail, history] = await Promise.all([
				api.get<{ user: Person }>(`/users/${person.id}`),
				api.get<{ bookings: BookingHistory[] }>(
					`/users/${person.id}/history`,
				),
			]);
			setSelectedStudent(detail.user);
			setStudentHistory(history.bookings);
		} catch (error) {
			toast.error(errorMessage(error));
		}
	};

	const submitManager = managerForm.handleSubmit(async (values) => {
		try {
			await api.post('/auth/register-manager', values);
			toast.success('Manager account created.');
			managerForm.reset();
			await load();
		} catch (error) {
			toast.error(errorMessage(error));
		}
	});
	const submitClosure = closureForm.handleSubmit(async (values) => {
		try {
			const result = await api.post<{ message?: string }>(
				'/closures',
				values,
			);
			toast.success(
				result.message ||
					'Closure dates recorded and affected bookings credited.',
			);
			closureForm.reset();
			await load();
		} catch (error) {
			toast.error(errorMessage(error));
		}
	});
	const submitNotice = noticeForm.handleSubmit(async (values) => {
		try {
			await api.post('/notices', {
				title: values.title,
				content: values.content,
				target_user_id: values.target_user_id
					? Number(values.target_user_id)
					: null,
			});
			toast.success('Notice published.');
			noticeForm.reset();
			setSelectedNoticeStudent(null);
			setNoticeStudentQuery('');
			setNoticeStudentResults([]);
			await load();
		} catch (error) {
			toast.error(errorMessage(error));
		}
	});
	const adjustCapacity = (delta: number) => {
		const parsed = Number.parseInt(capacityInput, 10);
		const current = Number.isFinite(parsed) ? parsed : seats.length || 20;
		const next = Math.min(500, Math.max(1, current + delta));
		setCapacityInput(String(next));
	};
	const handleUpdateCapacity = async (event: React.FormEvent) => {
		event.preventDefault();
		const targetCount = Number.parseInt(capacityInput, 10);
		if (!Number.isInteger(targetCount) || targetCount < 1 || targetCount > 500) {
			toast.error('Target cubicle count must be an integer between 1 and 500.');
			return;
		}
		if (
			seats.length > 0 &&
			targetCount < seats.length &&
			!window.confirm(
				`Decrease cubicle capacity from ${seats.length} to ${targetCount}? Unused highest-numbered cubicles will be removed; cubicles with bookings will be preserved.`,
			)
		) {
			return;
		}
		setUpdatingCapacity(true);
		setCapacityWarning(null);
		try {
			const res = await api.post<{
				previous_count: number;
				current_count: number;
				added: number;
				removed: number;
				warning: string | null;
			}>('/seats/capacity', { target_count: targetCount });
			setCapacityInput(String(res.current_count));
			if (res.warning) {
				setCapacityWarning(res.warning);
				toast(res.warning, { icon: '⚠️', duration: 6000 });
			}
			if (res.added > 0) {
				toast.success(`Added ${res.added} cubicle(s). Total capacity: ${res.current_count}.`);
			} else if (res.removed > 0 && !res.warning) {
				toast.success(`Removed ${res.removed} cubicle(s). Total capacity: ${res.current_count}.`);
			} else if (res.removed > 0 && res.warning) {
				toast.success(`Removed ${res.removed} unused cubicle(s) before stopping at ${res.current_count}.`);
			} else if (!res.warning) {
				toast.success(`Capacity remains at ${res.current_count} cubicles.`);
			}
			await loadSeatAssignments();
		} catch (error) {
			toast.error(errorMessage(error));
		} finally {
			setUpdatingCapacity(false);
		}
	};
	const submitReassignment = reassignmentForm.handleSubmit(async (values) => {
		try {
			await api.post(`/bookings/${values.booking_id}/reassign`, {
				new_seat_id: Number(values.new_seat_id),
			});
			toast.success('Future seat allocations moved.');
			reassignmentForm.reset();
			await Promise.all([load(), loadSeatAssignments()]);
		} catch (error) {
			toast.error(errorMessage(error));
		}
	});
	const setOperational = async (seat: Seat) => {
		try {
			await api.patch(`/seats/${seat.id}/operational`, {
				is_operational: !seat.is_operational,
			});
			toast.success(`${seat.seat_identifier} updated.`);
			await Promise.all([load(), loadSeatAssignments()]);
		} catch (error) {
			toast.error(errorMessage(error));
		}
	};
	const payoutStatus = async (
		payout: Payout,
		status: 'completed' | 'rejected',
	) => {
		try {
			await api.patch(`/wallet/payouts/${payout.id}`, { status });
			toast.success(
				status === 'completed'
					? 'Payout marked paid.'
					: 'Payout rejected and credited back.',
			);
			await load();
		} catch (error) {
			toast.error(errorMessage(error));
		}
	};
	const resolveMaintenance = async (item: Maintenance) => {
		try {
			await api.patch(`/maintenance/${item.id}/resolve`);
			toast.success('Issue resolved.');
			await load();
		} catch (error) {
			toast.error(errorMessage(error));
		}
	};
	const deleteNotice = async (notice: Notice) => {
		try {
			await api.delete(`/notices/${notice.id}`);
			toast.success('Notice deleted.');
			await load();
		} catch (error) {
			toast.error(errorMessage(error));
		}
	};
	const savePlanDraft = useCallback(
		async (plan: Plan) => {
			const draft = planDrafts[plan.id] ?? {
				price: String(plan.price),
				start_time: plan.start_time || '',
				end_time: plan.end_time || '',
			};
			const numericPrice = Number(draft.price);
			if (Number.isNaN(numericPrice) || numericPrice < 0) {
				toast.error('Enter a valid non-negative price.');
				return;
			}
			if (!draft.start_time.trim() || !draft.end_time.trim()) {
				toast.error('Start time and end time are required.');
				return;
			}
			setSavingPlanId(plan.id);
			try {
				await api.patch(`/pricing-plans/${plan.id}`, {
					price: numericPrice,
					start_time: draft.start_time.trim(),
					end_time: draft.end_time.trim(),
				});
				toast.success(`${plan.name} updated.`);
				await load();
			} catch (error) {
				toast.error(errorMessage(error));
			} finally {
				setSavingPlanId(null);
			}
		},
		[planDrafts, load],
	);

	useEffect(() => {
		const drafts: Record<
			number,
			{ price: string; start_time: string; end_time: string }
		> = {};
		for (const plan of plans) {
			drafts[plan.id] = {
				price: String(plan.price),
				start_time: plan.start_time || '',
				end_time: plan.end_time || '',
			};
		}
		setPlanDrafts(drafts);
	}, [plans]);

	const seatRangeBlocks = useMemo(() => {
		if (seats.length <= 30) return [];
		const maxNum = seats.reduce(
			(max, seat) => Math.max(max, getCubicleNumber(seat.seat_identifier)),
			seats.length,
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
	}, [seats]);

	const activeSeatRangeBlock = useMemo(() => {
		if (seats.length <= 30 || seatRangeFilter === 'all') return null;
		return seatRangeBlocks.find((b) => b.id === seatRangeFilter) ?? null;
	}, [seats.length, seatRangeFilter, seatRangeBlocks]);

	const blockScopedSeats = useMemo(() => {
		if (!activeSeatRangeBlock) return seats;
		return seats.filter((seat) => {
			const num = getCubicleNumber(seat.seat_identifier);
			return (
				num >= activeSeatRangeBlock.start &&
				num <= activeSeatRangeBlock.end
			);
		});
	}, [seats, activeSeatRangeBlock]);

	const seatAvailabilityCounts = useMemo(
		() => ({
			all: blockScopedSeats.length,
			available: blockScopedSeats.filter((s) =>
				matchesSeatAvailability(s, 'available'),
			).length,
			unbooked: blockScopedSeats.filter((s) =>
				matchesSeatAvailability(s, 'unbooked'),
			).length,
			booked: blockScopedSeats.filter((s) =>
				matchesSeatAvailability(s, 'booked'),
			).length,
			offline: blockScopedSeats.filter((s) =>
				matchesSeatAvailability(s, 'offline'),
			).length,
		}),
		[blockScopedSeats],
	);

	const seatShiftCounts = useMemo(
		() => ({
			any: blockScopedSeats.length,
			first_half: blockScopedSeats.filter((s) =>
				matchesSeatOpenShift(s, 'first_half'),
			).length,
			second_half: blockScopedSeats.filter((s) =>
				matchesSeatOpenShift(s, 'second_half'),
			).length,
			full: blockScopedSeats.filter((s) =>
				matchesSeatOpenShift(s, 'full'),
			).length,
		}),
		[blockScopedSeats],
	);

	const pendingPayouts = useMemo(
		() => payouts.filter((p) => p.status === 'pending_payout'),
		[payouts],
	);

	const studentColumns = useMemo<DataTableColumn<Person>[]>(
		() => [
			{
				key: 'name',
				header: 'Student',
				sortable: true,
				sortAccessor: (person) => person.name,
				render: (person) => (
					<div>
						<button
							type='button'
							className='font-medium text-primary hover:underline'
							onClick={() => void showStudent(person)}
						>
							{person.name}
						</button>
						<div className='text-xs text-muted-foreground'>
							{person.email}
						</div>
					</div>
				),
			},
			{
				key: 'status',
				header: 'Status',
				sortable: true,
				sortAccessor: (person) => person.status,
				cellClassName: 'capitalize',
				render: (person) => person.status,
			},
			{
				key: 'credit_balance',
				header: 'Wallet',
				sortable: true,
				sortAccessor: (person) => Number(person.credit_balance || 0),
				render: (person) => money(person.credit_balance),
			},
			{
				key: 'created_at',
				header: 'Joined',
				sortable: true,
				sortAccessor: (person) =>
					person.created_at ? new Date(person.created_at) : null,
				render: (person) => dateLabel(person.created_at),
			},
			{
				key: 'actions',
				header: 'Actions',
				render: (person) => (
					<div className='flex gap-2'>
						{person.status !== 'blacklisted' && (
							<Button
								size='sm'
								variant='outline'
								onClick={() =>
									void updateStatus(person, 'blacklisted')
								}
							>
								Blacklist
							</Button>
						)}
						{isAdmin && person.status === 'blacklisted' && (
							<Button
								size='sm'
								variant='outline'
								onClick={() =>
									void updateStatus(person, 'active')
								}
							>
								Un-blacklist
							</Button>
						)}
						{isAdmin && (
							<Button
								size='sm'
								variant='destructive'
								onClick={() => void deleteUser(person)}
							>
								Delete
							</Button>
						)}
					</div>
				),
			},
		],
		[isAdmin],
	);

	const staffColumns = useMemo<DataTableColumn<Person>[]>(
		() => [
			{
				key: 'name',
				header: 'Name',
				sortable: true,
				sortAccessor: (person) => person.name,
				render: (person) => (
					<div>
						<div className='font-medium'>{person.name}</div>
						<div className='text-xs text-muted-foreground'>
							{person.email}
						</div>
					</div>
				),
			},
			{
				key: 'role',
				header: 'Role',
				sortable: true,
				sortAccessor: (person) => person.role,
				cellClassName: 'capitalize',
				render: (person) => person.role,
			},
			{
				key: 'status',
				header: 'Status',
				sortable: true,
				sortAccessor: (person) => person.status,
				cellClassName: 'capitalize',
				render: (person) => person.status,
			},
			{
				key: 'actions',
				header: 'Actions',
				render: (person) =>
					person.id !== user?.id ? (
						<div className='flex gap-2'>
							{person.status === 'blacklisted' ? (
								<Button
									size='sm'
									variant='outline'
									onClick={() =>
										void updateStatus(person, 'active')
									}
								>
									Un-blacklist
								</Button>
							) : (
								<Button
									size='sm'
									variant='outline'
									onClick={() =>
										void updateStatus(person, 'blacklisted')
									}
								>
									Blacklist
								</Button>
							)}
							<Button
								size='sm'
								variant='destructive'
								onClick={() => void deleteUser(person)}
							>
								Delete
							</Button>
						</div>
					) : (
						<span className='text-xs text-muted-foreground'>
							Current account
						</span>
					),
			},
		],
		[user?.id],
	);

	const closureColumns = useMemo<DataTableColumn<Closure>[]>(
		() => [
			{
				key: 'closure_date',
				header: 'Date',
				sortable: true,
				sortAccessor: (item) => item.closure_date,
				cellClassName: 'font-medium',
				render: (item) => dateLabel(`${item.closure_date}T00:00:00`),
			},
			{
				key: 'reason',
				header: 'Reason',
				sortable: true,
				sortAccessor: (item) => item.reason,
				cellClassName: 'whitespace-normal text-muted-foreground',
				render: (item) => item.reason,
			},
		],
		[],
	);

	const payoutColumns = useMemo<DataTableColumn<Payout>[]>(
		() => [
			{
				key: 'user_name',
				header: 'Student',
				sortable: true,
				sortAccessor: (p) => p.user_name || '',
				render: (p) => (
					<div>
						<div>{p.user_name}</div>
						<div className='text-xs text-muted-foreground'>
							{p.user_email}
						</div>
					</div>
				),
			},
			{
				key: 'amount',
				header: 'Amount',
				sortable: true,
				sortAccessor: (p) => Number(p.amount || 0),
				render: (p) => money(p.amount),
			},
			{
				key: 'created_at',
				header: 'Requested',
				sortable: true,
				sortAccessor: (p) =>
					p.created_at ? new Date(p.created_at) : null,
				render: (p) => dateLabel(p.created_at),
			},
			{
				key: 'actions',
				header: 'Actions',
				render: (p) => (
					<div className='flex gap-2'>
						<Button
							size='sm'
							onClick={() => void payoutStatus(p, 'completed')}
						>
							Mark paid
						</Button>
						<Button
							size='sm'
							variant='outline'
							onClick={() => void payoutStatus(p, 'rejected')}
						>
							Reject
						</Button>
					</div>
				),
			},
		],
		[],
	);

	const seatTableColumns = useMemo<DataTableColumn<Seat>[]>(
		() => [
			{
				key: 'seat_identifier',
				header: 'Cubicle',
				sortable: true,
				sortAccessor: (seat) => getCubicleNumber(seat.seat_identifier),
				cellClassName: 'font-bold',
				render: (seat) => seat.seat_identifier,
			},
			{
				key: 'is_operational',
				header: 'Status',
				sortable: true,
				sortAccessor: (seat) => getSeatScheduleStatus(seat),
				render: (seat) => {
					const statusKey = getSeatScheduleStatus(seat);
					const labelMap: Record<SeatStatusKey, string> = {
						unbooked: 'Unbooked',
						half_open: 'Half Open',
						full: 'Full',
						offline: 'Offline',
					};
					const dotMap: Record<SeatStatusKey, string> = {
						unbooked: 'bg-emerald-500',
						half_open: 'bg-sky-500',
						full: 'bg-rose-500',
						offline: 'bg-amber-500',
					};
					return (
						<Badge variant='outline' className='gap-1.5 text-xs font-medium'>
							<span className={`size-2 rounded-full ${dotMap[statusKey]}`} />
							{labelMap[statusKey]}
						</Badge>
					);
				},
			},
			{
				key: 'allocations',
				header: 'Occupants',
				sortable: true,
				sortAccessor: (seat) => seat.allocations.length,
				cellClassName: 'whitespace-normal',
				render: (seat) =>
					seat.allocations.length > 0 ? (
						<div className='flex flex-col gap-1.5'>
							{seat.allocations.map((allocation) => (
								<div
									key={allocation.id}
									title={allocation.user_email}
									className='flex flex-wrap items-center justify-between gap-2 rounded border bg-muted/40 px-2.5 py-1 text-xs'
								>
									<span className='font-medium text-foreground'>
										{allocation.user_name}
									</span>
									<div className='flex items-center gap-2'>
										<Badge variant='secondary' className='text-[11px]'>
											{shiftLabel(allocation.shift)}
										</Badge>
										<span className='text-muted-foreground'>
											{shortDate(allocation.start_date)} –{' '}
											{shortDate(allocation.end_date)}
										</span>
									</div>
								</div>
							))}
						</div>
					) : (
						<span className='text-xs text-muted-foreground'>
							{seat.is_operational ? 'No bookings' : 'Offline'}
						</span>
					),
			},
			{
				key: 'actions',
				header: 'Action',
				render: (seat) => (
					<Button
						type='button'
						size='sm'
						variant='outline'
						onClick={() => void setOperational(seat)}
					>
						{seat.is_operational ? 'Set Offline' : 'Set Online'}
					</Button>
				),
			},
		],
		[],
	);

	const maintenanceColumns = useMemo<DataTableColumn<Maintenance>[]>(
		() => [
			{
				key: 'seat_identifier',
				header: 'Cubicle',
				sortable: true,
				sortAccessor: (item) => getCubicleNumber(item.seat_identifier),
				cellClassName: 'font-semibold',
				render: (item) => item.seat_identifier,
			},
			{
				key: 'user_name',
				header: 'Reported By',
				sortable: true,
				sortAccessor: (item) => item.user_name,
				render: (item) => item.user_name,
			},
			{
				key: 'issue_description',
				header: 'Issue',
				sortable: true,
				sortAccessor: (item) => item.issue_description,
				cellClassName: 'max-w-md whitespace-normal text-muted-foreground',
				render: (item) => item.issue_description,
			},
			{
				key: 'status',
				header: 'Status',
				sortable: true,
				sortAccessor: (item) => item.status,
				cellClassName: 'capitalize',
				render: (item) => item.status,
			},
			{
				key: 'created_at',
				header: 'Reported',
				sortable: true,
				sortAccessor: (item) =>
					item.created_at ? new Date(item.created_at) : null,
				render: (item) => dateLabel(item.created_at),
			},
			{
				key: 'actions',
				header: 'Action',
				render: (item) =>
					item.status === 'open' ? (
						<Button
							size='sm'
							onClick={() => void resolveMaintenance(item)}
						>
							Mark resolved
						</Button>
					) : (
						<span className='text-xs text-muted-foreground'>
							Resolved
						</span>
					),
			},
		],
		[],
	);

	const pricingColumns = useMemo<DataTableColumn<Plan>[]>(
		() => [
			{
				key: 'name',
				header: 'Plan',
				sortable: true,
				sortAccessor: (plan) => plan.name,
				render: (plan) => (
					<div>
						<div className='font-medium'>{plan.name}</div>
						<div className='text-xs capitalize text-muted-foreground'>
							{plan.duration_type} ·{' '}
							{plan.shift_type.replace('_', ' ')}
						</div>
					</div>
				),
			},
			{
				key: 'price',
				header: 'Price (₹)',
				sortable: true,
				sortAccessor: (plan) => Number(plan.price),
				render: (plan) => {
					const draft = planDrafts[plan.id] ?? {
						price: String(plan.price),
						start_time: plan.start_time || '',
						end_time: plan.end_time || '',
					};
					return (
						<Input
							type='number'
							step='0.01'
							min='0'
							aria-label={`${plan.name} price`}
							value={draft.price}
							onChange={(event) =>
								setPlanDrafts((prev) => ({
									...prev,
									[plan.id]: {
										...draft,
										price: event.target.value,
									},
								}))
							}
							className='h-8 w-28'
						/>
					);
				},
			},
			{
				key: 'start_time',
				header: 'Start Time',
				sortable: true,
				sortAccessor: (plan) => plan.start_time || '',
				render: (plan) => {
					const draft = planDrafts[plan.id] ?? {
						price: String(plan.price),
						start_time: plan.start_time || '',
						end_time: plan.end_time || '',
					};
					return (
						<Input
							type='text'
							aria-label={`${plan.name} start time`}
							value={draft.start_time}
							onChange={(event) =>
								setPlanDrafts((prev) => ({
									...prev,
									[plan.id]: {
										...draft,
										start_time: event.target.value,
									},
								}))
							}
							className='h-8 w-28'
						/>
					);
				},
			},
			{
				key: 'end_time',
				header: 'End Time',
				sortable: true,
				sortAccessor: (plan) => plan.end_time || '',
				render: (plan) => {
					const draft = planDrafts[plan.id] ?? {
						price: String(plan.price),
						start_time: plan.start_time || '',
						end_time: plan.end_time || '',
					};
					return (
						<Input
							type='text'
							aria-label={`${plan.name} end time`}
							value={draft.end_time}
							onChange={(event) =>
								setPlanDrafts((prev) => ({
									...prev,
									[plan.id]: {
										...draft,
										end_time: event.target.value,
									},
								}))
							}
							className='h-8 w-28'
						/>
					);
				},
			},
			{
				key: 'actions',
				header: 'Action',
				render: (plan) => (
					<Button
						type='button'
						size='sm'
						disabled={savingPlanId === plan.id}
						onClick={() => void savePlanDraft(plan)}
					>
						{savingPlanId === plan.id ? 'Saving…' : 'Save'}
					</Button>
				),
			},
		],
		[planDrafts, savingPlanId, savePlanDraft],
	);

	const studentHistoryColumns = useMemo<DataTableColumn<BookingHistory>[]>(
		() => [
			{
				key: 'plan_name',
				header: 'Plan',
				sortable: true,
				sortAccessor: (entry) => entry.plan_name,
				render: (entry) => entry.plan_name,
			},
			{
				key: 'seat_identifier',
				header: 'Cubicle',
				sortable: true,
				sortAccessor: (entry) =>
					getCubicleNumber(entry.seat_identifier),
				render: (entry) => entry.seat_identifier,
			},
			{
				key: 'shift',
				header: 'Shift',
				sortable: true,
				sortAccessor: (entry) => entry.shift,
				cellClassName: 'capitalize',
				render: (entry) => entry.shift.replace('_', ' '),
			},
			{
				key: 'start_date',
				header: 'Dates',
				sortable: true,
				sortAccessor: (entry) => entry.start_date,
				render: (entry) =>
					`${dateLabel(entry.start_date)} – ${dateLabel(entry.end_date)}`,
			},
			{
				key: 'amount_paid',
				header: 'Paid',
				sortable: true,
				sortAccessor: (entry) => Number(entry.amount_paid || 0),
				render: (entry) => money(entry.amount_paid),
			},
		],
		[],
	);

	if (loading || !user || user.role === 'student')
		return (
			<main className='mx-auto w-full max-w-7xl flex-1 px-4 py-12 text-muted-foreground'>
				Loading operations portal…
			</main>
		);

	const normalizedSeatSearch = seatSearch.trim().toLowerCase();
	const visibleSeats = blockScopedSeats
		.filter((seat) => {
			if (!matchesSeatAvailability(seat, seatAvailabilityFilter)) {
				return false;
			}
			if (!matchesSeatOpenShift(seat, seatShiftFilter)) {
				return false;
			}
			return (
				!normalizedSeatSearch ||
				seat.seat_identifier
					.toLowerCase()
					.includes(normalizedSeatSearch) ||
				seat.allocations.some((allocation) =>
					`${allocation.user_name} ${allocation.user_email}`
						.toLowerCase()
						.includes(normalizedSeatSearch),
				)
			);
		})
		.slice()
		.sort((a, b) => {
			if (seatSort === 'occupied')
				return (
					Number(b.allocations.length > 0) -
						Number(a.allocations.length > 0) ||
					a.seat_identifier.localeCompare(
						b.seat_identifier,
						undefined,
						{ numeric: true },
					)
				);
			if (seatSort === 'available')
				return (
					Number(a.allocations.length > 0) -
						Number(b.allocations.length > 0) ||
					a.seat_identifier.localeCompare(
						b.seat_identifier,
						undefined,
						{ numeric: true },
					)
				);
			if (seatSort === 'offline')
				return (
					Number(a.is_operational) - Number(b.is_operational) ||
					a.seat_identifier.localeCompare(
						b.seat_identifier,
						undefined,
						{ numeric: true },
					)
				);
			return a.seat_identifier.localeCompare(
				b.seat_identifier,
				undefined,
				{ numeric: true },
			);
		});
	const tabs = [
		['seats', 'Seats & maintenance'],
		['directory', 'Directory'],
		['closures', 'Closures & payouts'],
		['notices', 'Notices'],
		...(isAdmin ? [['pricing', 'Pricing'] as string[]] : []),
	];
	const activeBookings = bookings.filter(
		(item) =>
			item.payment_status === 'completed' &&
			item.end_date >= new Date().toISOString().slice(0, 10),
	);
	const closureRules = (name: 'start_date' | 'end_date' | 'reason') => ({
		required: `${name === 'reason' ? 'Reason' : name === 'start_date' ? 'Start date' : 'End date'} is required`,
		...(name === 'end_date'
			? {
					validate: (value: string) =>
						!closureForm.getValues('start_date') ||
						value >= closureForm.getValues('start_date') ||
						'End date must be on or after start date',
				}
			: {}),
	});

	return (
		<main className='mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-8 sm:px-6'>
			<header>
				<p className='text-sm font-medium text-primary'>
					{isAdmin ? 'Administrator' : 'Manager'} workspace
				</p>
				<h1 className='text-3xl font-bold tracking-tight'>
					Operations Portal
				</h1>
				<p className='mt-1 text-muted-foreground'>
					Manage people, library operations, and student support.
				</p>
			</header>
			<nav className='flex flex-wrap gap-2 border-b pb-3'>
				{tabs.map(([id, label]) => (
					<Button
						key={id}
						variant={tab === id ? 'default' : 'outline'}
						size='sm'
						onClick={() => setTab(id)}
					>
						{label}
					</Button>
				))}
				<Button
					variant='ghost'
					size='sm'
					className='ml-auto'
					onClick={() =>
						void Promise.all([
							load(),
							loadStudents(),
							loadSeatAssignments(),
						])
					}
					disabled={busy}
				>
					{busy ? 'Refreshing…' : 'Refresh data'}
				</Button>
			</nav>

			{tab === 'directory' && (
				<div className='space-y-6'>
					<Card>
						<CardHeader>
							<CardTitle>Students</CardTitle>
							<CardDescription>
								Student account status, wallet balances, and
								subscription history.
							</CardDescription>
						</CardHeader>
						<CardContent className='space-y-4'>
							<div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
								<Input
									value={studentSearchInput}
									onChange={(event) =>
										setStudentSearchInput(event.target.value)
									}
									placeholder='Search students by name or email…'
									className='sm:max-w-sm'
								/>
								<select
									aria-label='Filter students by status'
									value={studentStatusFilter}
									onChange={(event) => {
										setStudentStatusFilter(
											event.target.value as
												| 'all'
												| 'active'
												| 'inactive'
												| 'blacklisted',
										);
										setStudentPage(1);
									}}
									className='h-9 rounded-md border border-input bg-background px-3 text-sm sm:w-44'
								>
									<option value='all'>All statuses</option>
									<option value='active'>Active</option>
									<option value='inactive'>Inactive</option>
									<option value='blacklisted'>
										Blacklisted
									</option>
								</select>
							</div>
							<DataTable
								data={students}
								columns={studentColumns}
								getRowKey={(person) => person.id}
								loading={loadingStudents}
								loadingText='Loading students…'
								emptyText='No students found.'
								manualPagination
								page={studentPage}
								pageSize={studentPageSize}
								totalItems={studentPagination.total}
								onPageChange={(nextPage) =>
									setStudentPage(nextPage)
								}
								onPageSizeChange={(nextSize) => {
									setStudentPageSize(nextSize);
									setStudentPage(1);
								}}
								maxHeightClassName='max-h-[460px]'
							/>
						</CardContent>
					</Card>
					{isAdmin && (
						<Card>
							<CardHeader>
								<CardTitle>Staff & managers</CardTitle>
								<CardDescription>
									Staff account controls. Your own account
									actions are disabled by policy.
								</CardDescription>
							</CardHeader>
							<CardContent className='space-y-5'>
								<DataTable
									data={staff}
									columns={staffColumns}
									getRowKey={(person) => person.id}
									defaultPageSize={10}
									maxHeightClassName='max-h-[380px]'
									emptyText='No staff accounts found.'
								/>
								<div className='max-w-2xl border-t pt-5'>
									<h3 className='mb-3 font-semibold'>
										Create manager account
									</h3>
									<Form {...managerForm}>
										<form
											onSubmit={submitManager}
											className='grid gap-3 sm:grid-cols-2'
										>
											{(
												[
													'name',
													'email',
													'password',
												] as const
											).map((name) => (
												<FormField
													key={name}
													control={
														managerForm.control
													}
													name={name}
													rules={{
														required: `${name[0].toUpperCase()}${name.slice(1)} is required`,
														...(name === 'email'
															? {
																	pattern: {
																		value: /\S+@\S+\.\S+/,
																		message:
																			'Enter a valid email',
																	},
																}
															: {}),
														...(name === 'password'
															? {
																	minLength: {
																		value: 8,
																		message:
																			'Use at least 8 characters',
																	},
																}
															: {}),
													}}
													render={({ field }) => (
														<FormItem>
															<FormLabel className='capitalize'>
																{name}
															</FormLabel>
															<FormControl>
																<Input
																	{...field}
																	type={
																		name ===
																		'password'
																			? 'password'
																			: name ===
																				  'email'
																				? 'email'
																				: 'text'
																	}
																/>
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>
											))}
											<Button
												type='submit'
												className='self-end'
												disabled={
													managerForm.formState
														.isSubmitting
												}
											>
												Create manager
											</Button>
										</form>
									</Form>
								</div>
							</CardContent>
						</Card>
					)}
				</div>
			)}

			{tab === 'closures' && (
				<div className='grid gap-6 lg:grid-cols-2'>
					<Card>
						<CardHeader>
							<CardTitle>Schedule library closure</CardTitle>
							<CardDescription>
								Closed dates block booking and automatically
								credit students for removed allocations.
							</CardDescription>
						</CardHeader>
						<CardContent className='space-y-4'>
							<div className='rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:bg-amber-950/30 dark:text-amber-100'>
								Bookings that overlap this range are cancelled
								for the affected dates and credited to student
								wallets at the daily full-day rate (half rate
								for half shifts).
							</div>
							<Form {...closureForm}>
								<form
									onSubmit={submitClosure}
									className='space-y-4'
								>
									{(
										[
											'start_date',
											'end_date',
											'reason',
										] as const
									).map((name) => (
										<FormField
											key={name}
											control={closureForm.control}
											name={name}
											rules={closureRules(name)}
											render={({ field }) => (
												<FormItem>
													<FormLabel>
														{name === 'reason'
															? 'Reason'
															: name ===
																  'start_date'
																? 'Start date'
																: 'End date'}
													</FormLabel>
													<FormControl>
														{name === 'reason' ? (
															<Input
																{...field}
																placeholder='Public holiday'
															/>
														) : (
															<Input
																{...field}
																type='date'
															/>
														)}
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>
									))}
									<Button
										disabled={
											closureForm.formState.isSubmitting
										}
									>
										Record closure
									</Button>
								</form>
							</Form>
						</CardContent>
					</Card>
					<Card>
						<CardHeader>
							<CardTitle>Closure calendar</CardTitle>
						</CardHeader>
						<CardContent>
							<DataTable
								data={closures}
								columns={closureColumns}
								getRowKey={(item) => item.id}
								defaultPageSize={10}
								maxHeightClassName='max-h-[380px]'
								emptyText='No closure dates recorded.'
							/>
						</CardContent>
					</Card>
					<Card className='lg:col-span-2'>
						<CardHeader>
							<CardTitle>Pending refund payouts</CardTitle>
							<CardDescription>
								Approve a cash/UPI payout or reject it to
								restore wallet credit.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<DataTable
								data={pendingPayouts}
								columns={payoutColumns}
								getRowKey={(p) => p.id}
								defaultPageSize={10}
								maxHeightClassName='max-h-[380px]'
								emptyText='No pending payouts.'
							/>
						</CardContent>
					</Card>
				</div>
			)}

			{tab === 'seats' && (
				<div className='space-y-6'>
					{isAdmin && (
						<Card>
							<CardHeader>
								<CardTitle>Manage Cubicle Capacity</CardTitle>
								<CardDescription>
									Scale library cubicles dynamically between 1
									and 500. Currently configured for{' '}
									<strong className='text-foreground'>
										{seats.length}
									</strong>{' '}
									cubicles.
								</CardDescription>
							</CardHeader>
							<CardContent className='space-y-4'>
								<form
									onSubmit={handleUpdateCapacity}
									className='flex flex-wrap items-end gap-3'
								>
									<label className='space-y-1.5 text-sm font-medium'>
										Target cubicle count
										<Input
											type='number'
											min={1}
											max={500}
											value={capacityInput}
											onChange={(event) =>
												setCapacityInput(
													event.target.value,
												)
											}
											className='w-36'
										/>
									</label>
									<div className='flex items-center gap-1.5'>
										{([-10, -1, 1, 10] as const).map(
											(delta) => (
												<Button
													key={delta}
													type='button'
													size='sm'
													variant='outline'
													onClick={() =>
														adjustCapacity(delta)
													}
												>
													{delta > 0
														? `+${delta}`
														: delta}
												</Button>
											),
										)}
									</div>
									<Button
										type='submit'
										disabled={
											updatingCapacity ||
											!capacityInput ||
											Number.parseInt(capacityInput, 10) ===
												seats.length
										}
									>
										{updatingCapacity
											? 'Updating…'
											: 'Update Capacity'}
									</Button>
								</form>
								{capacityWarning && (
									<div
										role='alert'
										className='rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100'
									>
										{capacityWarning}
									</div>
								)}
							</CardContent>
						</Card>
					)}
					<Card>
						<CardHeader>
							<CardTitle>Cubicle operations</CardTitle>
							<CardDescription>
								Inspect date occupancy, filter by availability or
								open shift, and toggle operational status.
							</CardDescription>
						</CardHeader>
						<CardContent className='space-y-4'>
							{/* Toolbar Row 1: Date, Search, Sort, View Toggle */}
							<div className='grid gap-3 md:grid-cols-[180px_1fr_200px_auto] md:items-end'>
								<label className='space-y-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
									Date
									<Input
										type='date'
										value={seatDate}
										onChange={(event) =>
											setSeatDate(event.target.value)
										}
									/>
								</label>
								<label className='space-y-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
									Search
									<Input
										value={seatSearch}
										onChange={(event) =>
											setSeatSearch(event.target.value)
										}
										placeholder='Cubicle ID, student name or email…'
									/>
								</label>
								<label className='space-y-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
									Sort
									<select
										value={seatSort}
										onChange={(event) =>
											setSeatSort(event.target.value)
										}
										className='h-9 w-full rounded-md border border-input bg-background px-3 text-sm font-normal text-foreground'
									>
										<option value='number'>
											Cubicle Order (C1–C
											{Math.max(seats.length, 1)})
										</option>
										<option value='occupied'>
											Occupied First
										</option>
										<option value='available'>
											Available First
										</option>
										<option value='offline'>
											Offline First
										</option>
									</select>
								</label>
								<div
									role='group'
									aria-label='Cubicle view mode'
									className='inline-flex h-9 shrink-0 items-center rounded-lg border bg-muted/40 p-1'
								>
									<Button
										type='button'
										size='sm'
										variant={
											seatViewMode === 'grid'
												? 'default'
												: 'ghost'
										}
										className='h-7 px-3 text-xs'
										onClick={() => setSeatViewMode('grid')}
									>
										Compact Grid
									</Button>
									<Button
										type='button'
										size='sm'
										variant={
											seatViewMode === 'table'
												? 'default'
												: 'ghost'
										}
										className='h-7 px-3 text-xs'
										onClick={() => setSeatViewMode('table')}
									>
										Table View
									</Button>
								</div>
							</div>

							{/* Toolbar Row 2: Range, Availability Status & Open Shift Pills */}
							<div className='space-y-2.5 rounded-xl border bg-muted/25 p-3'>
								{seats.length > 30 && (
									<div className='flex flex-wrap items-center gap-1.5'>
										<span className='mr-1 text-xs font-semibold text-muted-foreground'>
											Range:
										</span>
										<Button
											type='button'
											size='sm'
											variant={
												!activeSeatRangeBlock
													? 'default'
													: 'outline'
											}
											className='h-7 px-2.5 text-xs'
											onClick={() =>
												setSeatRangeFilter('all')
											}
										>
											All ({seats.length})
										</Button>
										{seatRangeBlocks.map((block) => (
											<Button
												key={block.id}
												type='button'
												size='sm'
												variant={
													activeSeatRangeBlock?.id ===
													block.id
														? 'default'
														: 'outline'
												}
												className='h-7 px-2.5 text-xs'
												onClick={() =>
													setSeatRangeFilter(block.id)
												}
											>
												{block.label}
											</Button>
										))}
									</div>
								)}
								<div className='flex flex-wrap items-center gap-1.5'>
									<span className='mr-1 text-xs font-semibold text-muted-foreground'>
										Status:
									</span>
									{(
										[
											['all', 'All'],
											['available', 'Available'],
											['unbooked', 'Unbooked'],
											['booked', 'Booked'],
											['offline', 'Offline'],
										] as const
									).map(([id, label]) => (
										<Button
											key={id}
											type='button'
											size='sm'
											variant={
												seatAvailabilityFilter === id
													? 'default'
													: 'outline'
											}
											className='h-7 px-2.5 text-xs'
											onClick={() =>
												setSeatAvailabilityFilter(id)
											}
										>
											{label} ({seatAvailabilityCounts[id]})
										</Button>
									))}
								</div>
								<div className='flex flex-wrap items-center gap-1.5'>
									<span className='mr-1 text-xs font-semibold text-muted-foreground'>
										Open Shift:
									</span>
									{(
										[
											['any', 'Any Shift'],
											['first_half', '1st Half Free'],
											['second_half', '2nd Half Free'],
											['full', 'Full Day Free'],
										] as const
									).map(([id, label]) => (
										<Button
											key={id}
											type='button'
											size='sm'
											variant={
												seatShiftFilter === id
													? 'default'
													: 'outline'
											}
											className='h-7 px-2.5 text-xs'
											onClick={() =>
												setSeatShiftFilter(id)
											}
										>
											{label} ({seatShiftCounts[id]})
										</Button>
									))}
								</div>
							</div>

							{seatViewMode === 'table' ? (
								<DataTable
									data={visibleSeats}
									columns={seatTableColumns}
									getRowKey={(seat) => seat.id}
									loading={loadingSeatAssignments}
									loadingText='Loading cubicle assignments…'
									emptyText='No cubicles match the current filters.'
									defaultPageSize={25}
									maxHeightClassName='max-h-[480px]'
								/>
							) : loadingSeatAssignments ? (
								<p className='py-8 text-center text-sm text-muted-foreground'>
									Loading cubicle assignments…
								</p>
							) : (
								<div className='max-h-[480px] overflow-y-auto pr-1'>
									<div className='grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3'>
										{visibleSeats.map((seat) => {
											const statusKey =
												getSeatScheduleStatus(seat);
											const statusText: Record<
												SeatStatusKey,
												string
											> = {
												unbooked: 'Unbooked',
												half_open: 'Half Open',
												full: 'Full',
												offline: 'Offline',
											};
											const dotColor: Record<
												SeatStatusKey,
												string
											> = {
												unbooked: 'bg-emerald-500',
												half_open: 'bg-sky-500',
												full: 'bg-rose-500',
												offline: 'bg-amber-500',
											};
											const cardSurface: Record<
												SeatStatusKey,
												string
											> = {
												unbooked:
													'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/15',
												half_open:
													'border-sky-200 bg-sky-50/50 dark:border-sky-900/60 dark:bg-sky-950/15',
												full: 'border-border bg-card',
												offline:
													'border-amber-300 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/20',
											};
											return (
												<article
													key={seat.id}
													className={`rounded-lg border p-3 ${cardSurface[statusKey]}`}
												>
													<div className='flex items-center justify-between gap-2'>
														<div className='flex items-center gap-2'>
															<span
																className={`size-2.5 shrink-0 rounded-full ${dotColor[statusKey]}`}
															/>
															<h3 className='text-sm font-bold'>
																{
																	seat.seat_identifier
																}
															</h3>
															<Badge
																variant='outline'
																className='h-5 px-2 text-[11px] font-medium'
															>
																{
																	statusText[
																		statusKey
																	]
																}
															</Badge>
														</div>
														<Button
															type='button'
															size='sm'
															variant='outline'
															className='h-7 px-2.5 text-xs'
															onClick={() =>
																void setOperational(
																	seat,
																)
															}
														>
															{seat.is_operational
																? 'Set Offline'
																: 'Set Online'}
														</Button>
													</div>
													{seat.allocations.length >
														0 && (
														<div className='mt-2.5 space-y-1.5 border-t pt-2.5'>
															{seat.allocations.map(
																(
																	allocation,
																) => (
																	<div
																		key={
																			allocation.id
																		}
																		title={
																			allocation.user_email
																		}
																		className='flex flex-wrap items-center justify-between gap-2 rounded-md border bg-background/90 px-2.5 py-2 text-xs'
																	>
																		<span className='font-semibold text-foreground break-words'>
																			{
																				allocation.user_name
																			}
																		</span>
																		<div className='flex flex-wrap items-center gap-2'>
																			<Badge
																				variant='secondary'
																				className='px-2 py-0 text-[11px]'
																			>
																				{shiftLabel(
																					allocation.shift,
																				)}
																			</Badge>
																			<span className='whitespace-nowrap text-muted-foreground'>
																				{shortDate(
																					allocation.start_date,
																				)}{' '}
																				–{' '}
																				{shortDate(
																					allocation.end_date,
																				)}
																			</span>
																		</div>
																	</div>
																),
															)}
														</div>
													)}
												</article>
											);
										})}
										{!visibleSeats.length && (
											<p className='col-span-full py-8 text-center text-sm text-muted-foreground'>
												No cubicles match the current
												filters.
											</p>
										)}
									</div>
								</div>
							)}
						</CardContent>
					</Card>
					<Card>
						<CardHeader>
							<CardTitle>Reassign a subscription</CardTitle>
							<CardDescription>
								Only future allocations are moved. The
								destination must be operational and
								conflict-free.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<Form {...reassignmentForm}>
								<form
									onSubmit={submitReassignment}
									className='grid gap-4 md:grid-cols-[2fr_1fr_auto]'
								>
									{' '}
									<FormField
										control={reassignmentForm.control}
										name='booking_id'
										rules={{
											required:
												'Select an active subscription',
										}}
										render={({ field }) => (
											<FormItem>
												<FormLabel>
													Active subscription
												</FormLabel>
												<FormControl>
													<select
														{...field}
														className='h-10 w-full rounded-md border bg-background px-3 text-sm'
													>
														<option value=''>
															Select student /
															seat / plan
														</option>
														{activeBookings.map(
															(b) => (
																<option
																	key={b.id}
																	value={b.id}
																>
																	#{b.id} ·{' '}
																	{
																		b.user_name
																	}{' '}
																	·{' '}
																	{
																		b.seat_identifier
																	}{' '}
																	·{' '}
																	{
																		b.plan_name
																	}{' '}
																	(
																	{dateLabel(
																		b.end_date,
																	)}{' '}
																	end)
																</option>
															),
														)}
													</select>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
									<FormField
										control={reassignmentForm.control}
										name='new_seat_id'
										rules={{
											required:
												'Select an operational destination',
										}}
										render={({ field }) => (
											<FormItem>
												<FormLabel>
													Destination cubicle
												</FormLabel>
												<FormControl>
													<select
														{...field}
														className='h-10 w-full rounded-md border bg-background px-3 text-sm'
													>
														<option value=''>
															Choose seat
														</option>
														{seats
															.filter(
																(s) =>
																	s.is_operational,
															)
															.map((s) => (
																<option
																	key={s.id}
																	value={s.id}
																>
																	{
																		s.seat_identifier
																	}
																</option>
															))}
													</select>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
									<Button
										className='self-end'
										disabled={
											reassignmentForm.formState
												.isSubmitting
										}
									>
										Reassign
									</Button>
								</form>
							</Form>
						</CardContent>
					</Card>
					<Card>
						<CardHeader>
							<CardTitle>Maintenance requests</CardTitle>
						</CardHeader>
						<CardContent>
							<DataTable
								data={maintenance}
								columns={maintenanceColumns}
								getRowKey={(item) => item.id}
								defaultPageSize={10}
								maxHeightClassName='max-h-[380px]'
								emptyText='No maintenance requests.'
							/>
						</CardContent>
					</Card>
				</div>
			)}

			{tab === 'notices' && (
				<div className='grid gap-6 lg:grid-cols-[1fr_1.3fr]'>
					<Card>
						<CardHeader>
							<CardTitle>Publish a notice</CardTitle>
							<CardDescription>
								Leave the student blank to broadcast to all
								students.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<Form {...noticeForm}>
								<form
									onSubmit={submitNotice}
									className='space-y-4'
								>
									<FormField
										control={noticeForm.control}
										name='title'
										rules={{
											required: 'Title is required',
											maxLength: {
												value: 150,
												message:
													'Keep the title under 150 characters',
											},
										}}
										render={({ field }) => (
											<FormItem>
												<FormLabel>Title</FormLabel>
												<FormControl>
													<Input {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
									<FormField
										control={noticeForm.control}
										name='content'
										rules={{
											required: 'Content is required',
											minLength: {
												value: 3,
												message: 'Add more detail',
											},
										}}
										render={({ field }) => (
											<FormItem>
												<FormLabel>Message</FormLabel>
												<FormControl>
													<textarea
														{...field}
														rows={5}
														className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm'
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
									<FormField
										control={noticeForm.control}
										name='target_user_id'
										render={() => (
											<FormItem>
												<FormLabel>Audience</FormLabel>
												<FormControl>
													<div className='space-y-2'>
														{selectedNoticeStudent ? (
															<div className='flex items-center justify-between gap-2 rounded-md border bg-muted/40 px-3 py-2 text-sm'>
																<div className='min-w-0'>
																	<p className='truncate font-medium'>
																		{selectedNoticeStudent.name}
																	</p>
																	<p className='truncate text-xs text-muted-foreground'>
																		{selectedNoticeStudent.email}
																	</p>
																</div>
																<Button
																	type='button'
																	size='sm'
																	variant='ghost'
																	onClick={() => {
																		setSelectedNoticeStudent(null);
																		noticeForm.setValue('target_user_id', '');
																	}}
																>
																	Clear (All)
																</Button>
															</div>
														) : (
															<>
																<Input
																	value={noticeStudentQuery}
																	onChange={(event) =>
																		setNoticeStudentQuery(event.target.value)
																	}
																	placeholder='Search student by name or email (leave blank for all)…'
																/>
																{noticeStudentQuery.trim() !== '' && (
																	<div className='max-h-48 overflow-auto rounded-md border bg-background p-1 text-sm shadow-xs'>
																		{searchingNoticeStudents ? (
																			<p className='px-2 py-2 text-xs text-muted-foreground'>
																				Searching students…
																			</p>
																		) : noticeStudentResults.length > 0 ? (
																			noticeStudentResults.map((student) => (
																				<button
																					key={student.id}
																					type='button'
																					onClick={() => {
																						setSelectedNoticeStudent(student);
																						noticeForm.setValue('target_user_id', String(student.id));
																						setNoticeStudentQuery('');
																						setNoticeStudentResults([]);
																					}}
																					className='flex w-full items-center justify-between gap-2 rounded px-2.5 py-1.5 text-left hover:bg-muted'
																				>
																					<span className='min-w-0'>
																						<span className='block truncate font-medium'>
																							{student.name}
																						</span>
																						<span className='block truncate text-xs text-muted-foreground'>
																							{student.email}
																						</span>
																					</span>
																					<span className='shrink-0 text-xs capitalize text-muted-foreground'>
																						{student.status}
																					</span>
																				</button>
																			))
																		) : (
																			<p className='px-2 py-2 text-xs text-muted-foreground'>
																				No matching students found.
																			</p>
																		)}
																	</div>
																)}
															</>
														)}
													</div>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
									<Button
										disabled={
											noticeForm.formState.isSubmitting
										}
									>
										Publish notice
									</Button>
								</form>
							</Form>
						</CardContent>
					</Card>
					<Card>
						<CardHeader>
							<CardTitle>Published notices</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='max-h-[420px] space-y-3 overflow-y-auto pr-1'>
								{notices.map((notice) => (
									<article
										key={notice.id}
										className='rounded-lg border p-4'
									>
										<div className='flex justify-between gap-3'>
											<div>
												<h3 className='font-semibold'>
													{notice.title}
												</h3>
												<p className='mt-2 whitespace-pre-wrap text-sm text-muted-foreground'>
													{notice.content}
												</p>
												<p className='mt-2 text-xs text-muted-foreground'>
													{notice.target_user_id
														? `Tagged student #${notice.target_user_id}`
														: 'All students'}{' '}
													·{' '}
													{dateLabel(
														notice.created_at,
													)}
												</p>
											</div>
											<Button
												variant='destructive'
												size='sm'
												onClick={() =>
													void deleteNotice(notice)
												}
											>
												Delete
											</Button>
										</div>
									</article>
								))}
								{!notices.length && (
									<p className='text-sm text-muted-foreground'>
										No notices published.
									</p>
								)}
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{tab === 'pricing' && isAdmin && (
				<Card>
					<CardHeader>
						<CardTitle>Pricing plans & shift timings</CardTitle>
						<CardDescription>
							Price and opening hours apply to new bookings.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<DataTable
							data={plans}
							columns={pricingColumns}
							getRowKey={(plan) => plan.id}
							defaultPageSize={10}
							maxHeightClassName='max-h-[380px]'
							emptyText='No pricing plans.'
						/>
					</CardContent>
				</Card>
			)}

			{selectedStudent && (
				<div
					className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'
					onMouseDown={(event) => {
						if (event.target === event.currentTarget)
							setSelectedStudent(null);
					}}
				>
					<section
						role='dialog'
						aria-modal='true'
						className='max-h-[90vh] w-full max-w-3xl overflow-auto rounded-xl bg-background shadow-xl'
					>
						<div className='flex items-start justify-between border-b p-5'>
							<div>
								<h2 className='text-xl font-semibold'>
									{selectedStudent.name}
								</h2>
								<p className='text-sm text-muted-foreground'>
									{selectedStudent.email}
								</p>
							</div>
							<Button
								variant='outline'
								onClick={() => setSelectedStudent(null)}
							>
								Close
							</Button>
						</div>
						<div className='space-y-4 p-5'>
							<div className='grid gap-3 sm:grid-cols-3'>
								<div className='rounded-md border p-3'>
									<p className='text-xs text-muted-foreground'>
										Registered
									</p>
									<p className='font-medium'>
										{dateLabel(selectedStudent.created_at)}
									</p>
								</div>
								<div className='rounded-md border p-3'>
									<p className='text-xs text-muted-foreground'>
										Wallet credit
									</p>
									<p className='font-medium'>
										{money(selectedStudent.credit_balance)}
									</p>
								</div>
								<div className='rounded-md border p-3'>
									<p className='text-xs text-muted-foreground'>
										Account status
									</p>
									<p className='font-medium capitalize'>
										{selectedStudent.status}
									</p>
								</div>
							</div>
							<h3 className='font-semibold'>
								Subscription history
							</h3>
							<DataTable
								data={studentHistory}
								columns={studentHistoryColumns}
								getRowKey={(entry) => entry.id}
								defaultPageSize={10}
								maxHeightClassName='max-h-[340px]'
								emptyText='No subscription history.'
							/>
						</div>
					</section>
				</div>
			)}
		</main>
	);
}
