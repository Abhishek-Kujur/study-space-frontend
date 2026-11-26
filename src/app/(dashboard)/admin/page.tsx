'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { AxiosError } from 'axios';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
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
		first_half: 'First Half',
		second_half: 'Second Half',
	})[shift];

function PricingPlanEditor({
	plan,
	onSave,
}: {
	plan: Plan;
	onSave: (
		values: Pick<Plan, 'price' | 'start_time' | 'end_time'>,
	) => Promise<void>;
}) {
	const form = useForm<Pick<Plan, 'price' | 'start_time' | 'end_time'>>({
		defaultValues: {
			price: plan.price,
			start_time: plan.start_time,
			end_time: plan.end_time,
		},
	});
	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(onSave)}
				className='grid gap-3 rounded-lg border p-4 sm:grid-cols-[1.5fr_1fr_1fr_1fr_auto] sm:items-end'
			>
				<div>
					<p className='font-medium'>{plan.name}</p>
					<p className='text-xs capitalize text-muted-foreground'>
						{plan.duration_type} ·{' '}
						{plan.shift_type.replace('_', ' ')}
					</p>
				</div>
				{(['price', 'start_time', 'end_time'] as const).map((name) => (
					<FormField
						key={name}
						control={form.control}
						name={name}
						rules={
							name === 'price'
								? {
										required: 'Price is required',
										min: {
											value: 0,
											message: 'Price cannot be negative',
										},
									}
								: { required: 'Shift time is required' }
						}
						render={({ field }) => (
							<FormItem>
								<FormLabel className='text-xs'>
									{name === 'price'
										? 'Price (₹)'
										: name === 'start_time'
											? 'Start time'
											: 'End time'}
								</FormLabel>
								<FormControl>
									<Input
										{...field}
										type={
											name === 'price' ? 'number' : 'text'
										}
										step={
											name === 'price'
												? '0.01'
												: undefined
										}
										min={name === 'price' ? '0' : undefined}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				))}
				<Button
					type='submit'
					disabled={form.formState.isSubmitting}
				>
					Save
				</Button>
			</form>
		</Form>
	);
}

export default function AdminPage() {
	const { user, loading } = useAuth();
	const router = useRouter();
	const isAdmin = user?.role === 'admin';
	const [tab, setTab] = useState('seats');
	const [students, setStudents] = useState<Person[]>([]);
	const [staff, setStaff] = useState<Person[]>([]);
	const [selectedStudent, setSelectedStudent] = useState<Person | null>(null);
	const [studentHistory, setStudentHistory] = useState<BookingHistory[]>([]);
	const [closures, setClosures] = useState<Closure[]>([]);
	const [payouts, setPayouts] = useState<Payout[]>([]);
	const [seats, setSeats] = useState<Seat[]>([]);
	const [seatDate, setSeatDate] = useState(localDateInput);
	const [seatShift, setSeatShift] = useState('all');
	const [seatSearch, setSeatSearch] = useState('');
	const [seatSort, setSeatSort] = useState('number');
	const [loadingSeatAssignments, setLoadingSeatAssignments] = useState(false);
	const [bookings, setBookings] = useState<Booking[]>([]);
	const [maintenance, setMaintenance] = useState<Maintenance[]>([]);
	const [notices, setNotices] = useState<Notice[]>([]);
	const [plans, setPlans] = useState<Plan[]>([]);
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
				.get<{ users: Person[] }>('/users?role=student')
				.then((r) => setStudents(r.users)),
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

	const loadSeatAssignments = useCallback(async () => {
		if (!user || user.role === 'student' || !seatDate) return;
		setLoadingSeatAssignments(true);
		try {
			const result = await api.get<{ seats: Seat[] }>('/seats', {
				params: { date: seatDate, shift: seatShift },
			});
			setSeats(result.seats);
		} catch (error) {
			toast.error(errorMessage(error));
		} finally {
			setLoadingSeatAssignments(false);
		}
	}, [user, seatDate, seatShift]);
	useEffect(() => {
		void loadSeatAssignments();
	}, [loadSeatAssignments]);

	const updateStatus = async (person: Person, status: string) => {
		try {
			await api.patch(`/users/${person.id}/status`, { status });
			toast.success(`Account marked ${status}.`);
			await load();
		} catch (error) {
			toast.error(errorMessage(error));
		}
	};
	const deleteUser = async (person: Person) => {
		if (!window.confirm(`Soft-delete ${person.name}'s account?`)) return;
		try {
			await api.delete(`/users/${person.id}`);
			toast.success('Account deleted.');
			await load();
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
			await load();
		} catch (error) {
			toast.error(errorMessage(error));
		}
	});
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
	const savePlan = async (
		plan: Plan,
		values: Pick<Plan, 'price' | 'start_time' | 'end_time'>,
	) => {
		try {
			await api.patch(`/pricing-plans/${plan.id}`, {
				price: Number(values.price),
				start_time: values.start_time,
				end_time: values.end_time,
			});
			toast.success(`${plan.name} updated.`);
			await load();
		} catch (error) {
			toast.error(errorMessage(error));
		}
	};

	if (loading || !user || user.role === 'student')
		return (
			<main className='mx-auto w-full max-w-7xl flex-1 px-4 py-12 text-muted-foreground'>
				Loading operations portal…
			</main>
		);
	const normalizedSeatSearch = seatSearch.trim().toLowerCase();
	const visibleSeats = seats
		.filter(
			(seat) =>
				!normalizedSeatSearch ||
				seat.seat_identifier
					.toLowerCase()
					.includes(normalizedSeatSearch) ||
				seat.allocations.some((allocation) =>
					`${allocation.user_name} ${allocation.user_email}`
						.toLowerCase()
						.includes(normalizedSeatSearch),
				),
		)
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
						void Promise.all([load(), loadSeatAssignments()])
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
						<CardContent>
							<div className='overflow-x-auto'>
								<table className='w-full text-left text-sm'>
									<thead>
										<tr className='border-b text-muted-foreground'>
											<th className='p-2'>Student</th>
											<th className='p-2'>Status</th>
											<th className='p-2'>Wallet</th>
											<th className='p-2'>Joined</th>
											<th className='p-2'>Actions</th>
										</tr>
									</thead>
									<tbody>
										{students.map((person) => (
											<tr
												key={person.id}
												className='border-b last:border-0'
											>
												<td className='p-2'>
													<button
														className='font-medium text-primary hover:underline'
														onClick={() =>
															void showStudent(
																person,
															)
														}
													>
														{person.name}
													</button>
													<div className='text-xs text-muted-foreground'>
														{person.email}
													</div>
												</td>
												<td className='p-2 capitalize'>
													{person.status}
												</td>
												<td className='p-2'>
													{money(
														person.credit_balance,
													)}
												</td>
												<td className='p-2'>
													{dateLabel(
														person.created_at,
													)}
												</td>
												<td className='p-2'>
													<div className='flex gap-2'>
														{person.status !==
															'blacklisted' && (
															<Button
																size='sm'
																variant='outline'
																onClick={() =>
																	void updateStatus(
																		person,
																		'blacklisted',
																	)
																}
															>
																Blacklist
															</Button>
														)}
														{isAdmin &&
															person.status ===
																'blacklisted' && (
																<Button
																	size='sm'
																	variant='outline'
																	onClick={() =>
																		void updateStatus(
																			person,
																			'active',
																		)
																	}
																>
																	Un-blacklist
																</Button>
															)}
														{isAdmin && (
															<Button
																size='sm'
																variant='destructive'
																onClick={() =>
																	void deleteUser(
																		person,
																	)
																}
															>
																Delete
															</Button>
														)}
													</div>
												</td>
											</tr>
										))}
									</tbody>
								</table>
								{students.length === 0 && (
									<p className='py-8 text-center text-sm text-muted-foreground'>
										No students found.
									</p>
								)}
							</div>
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
								<div className='overflow-x-auto'>
									<table className='w-full text-left text-sm'>
										<thead>
											<tr className='border-b text-muted-foreground'>
												<th className='p-2'>Name</th>
												<th className='p-2'>Role</th>
												<th className='p-2'>Status</th>
												<th className='p-2'>Actions</th>
											</tr>
										</thead>
										<tbody>
											{staff.map((person) => (
												<tr
													key={person.id}
													className='border-b last:border-0'
												>
													<td className='p-2'>
														{person.name}
														<div className='text-xs text-muted-foreground'>
															{person.email}
														</div>
													</td>
													<td className='p-2 capitalize'>
														{person.role}
													</td>
													<td className='p-2 capitalize'>
														{person.status}
													</td>
													<td className='p-2'>
														{person.id !==
															user.id && (
															<div className='flex gap-2'>
																{person.status ===
																'blacklisted' ? (
																	<Button
																		size='sm'
																		variant='outline'
																		onClick={() =>
																			void updateStatus(
																				person,
																				'active',
																			)
																		}
																	>
																		Un-blacklist
																	</Button>
																) : (
																	<Button
																		size='sm'
																		variant='outline'
																		onClick={() =>
																			void updateStatus(
																				person,
																				'blacklisted',
																			)
																		}
																	>
																		Blacklist
																	</Button>
																)}
																<Button
																	size='sm'
																	variant='destructive'
																	onClick={() =>
																		void deleteUser(
																			person,
																		)
																	}
																>
																	Delete
																</Button>
															</div>
														)}
													</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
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
							<div className='max-h-[28rem] space-y-2 overflow-auto'>
								{closures.map((item) => (
									<div
										key={item.id}
										className='flex justify-between gap-3 rounded-md border p-3 text-sm'
									>
										<span className='font-medium'>
											{dateLabel(
												item.closure_date + 'T00:00:00',
											)}
										</span>
										<span className='text-right text-muted-foreground'>
											{item.reason}
										</span>
									</div>
								))}
								{!closures.length && (
									<p className='text-sm text-muted-foreground'>
										No closure dates recorded.
									</p>
								)}
							</div>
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
							<div className='overflow-x-auto'>
								<table className='w-full text-left text-sm'>
									<thead>
										<tr className='border-b text-muted-foreground'>
											<th className='p-2'>Student</th>
											<th className='p-2'>Amount</th>
											<th className='p-2'>Requested</th>
											<th className='p-2'>Actions</th>
										</tr>
									</thead>
									<tbody>
										{payouts
											.filter(
												(p) =>
													p.status ===
													'pending_payout',
											)
											.map((p) => (
												<tr
													key={p.id}
													className='border-b'
												>
													<td className='p-2'>
														{p.user_name}
														<div className='text-xs text-muted-foreground'>
															{p.user_email}
														</div>
													</td>
													<td className='p-2'>
														{money(p.amount)}
													</td>
													<td className='p-2'>
														{dateLabel(
															p.created_at,
														)}
													</td>
													<td className='p-2'>
														<div className='flex gap-2'>
															<Button
																size='sm'
																onClick={() =>
																	void payoutStatus(
																		p,
																		'completed',
																	)
																}
															>
																Mark paid
															</Button>
															<Button
																size='sm'
																variant='outline'
																onClick={() =>
																	void payoutStatus(
																		p,
																		'rejected',
																	)
																}
															>
																Reject
															</Button>
														</div>
													</td>
												</tr>
											))}
									</tbody>
								</table>
								{!payouts.some(
									(p) => p.status === 'pending_payout',
								) && (
									<p className='py-6 text-center text-sm text-muted-foreground'>
										No pending payouts.
									</p>
								)}
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{tab === 'seats' && (
				<div className='space-y-6'>
					<Card>
						<CardHeader>
							<CardTitle>Cubicle operations</CardTitle>
							<CardDescription>
								Inspect date and shift assignments, search by
								cubicle or student, and toggle operational
								status.
							</CardDescription>
						</CardHeader>
						<CardContent className='space-y-5'>
							<div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
								<label className='space-y-1.5 text-sm font-medium'>
									Date
									<Input
										type='date'
										value={seatDate}
										onChange={(event) =>
											setSeatDate(event.target.value)
										}
									/>
								</label>
								<label className='space-y-1.5 text-sm font-medium'>
									Shift
									<select
										value={seatShift}
										onChange={(event) =>
											setSeatShift(event.target.value)
										}
										className='h-9 w-full rounded-3xl border border-transparent bg-input/50 px-3 text-sm'
									>
										<option value='all'>All Shifts</option>
										<option value='full'>Full Day</option>
										<option value='first_half'>
											First Half
										</option>
										<option value='second_half'>
											Second Half
										</option>
									</select>
								</label>
								<label className='space-y-1.5 text-sm font-medium'>
									Search
									<Input
										value={seatSearch}
										onChange={(event) =>
											setSeatSearch(event.target.value)
										}
										placeholder='Cubicle, student or email'
									/>
								</label>
								<label className='space-y-1.5 text-sm font-medium'>
									Sort
									<select
										value={seatSort}
										onChange={(event) =>
											setSeatSort(event.target.value)
										}
										className='h-9 w-full rounded-3xl border border-transparent bg-input/50 px-3 text-sm'
									>
										<option value='number'>
											Cubicle Order (C1–C20)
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
							</div>
							{loadingSeatAssignments ? (
								<p className='py-8 text-center text-sm text-muted-foreground'>
									Loading cubicle assignments…
								</p>
							) : (
								<div className='grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3'>
									{visibleSeats.map((seat) => (
										<article
											key={seat.id}
											className={`rounded-lg border p-4 ${seat.is_operational ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/20' : 'border-amber-300 bg-amber-50 dark:bg-amber-950/20'}`}
										>
											<div className='flex items-start justify-between gap-3'>
												<div>
													<h3 className='text-lg font-bold'>
														{seat.seat_identifier}
													</h3>
													<span className='text-xs'>
														{seat.is_operational
															? 'Active'
															: 'Offline'}
													</span>
												</div>
												<Button
													type='button'
													size='sm'
													variant='outline'
													onClick={() =>
														void setOperational(
															seat,
														)
													}
												>
													{seat.is_operational
														? 'Set Offline'
														: 'Set Active'}
												</Button>
											</div>
											<div className='mt-3 space-y-2 border-t pt-3'>
												{seat.allocations.length ? (
													seat.allocations.map(
														(allocation) => (
															<div
																key={
																	allocation.id
																}
																className='rounded-md bg-background/70 p-2 text-sm'
															>
																<p className='font-medium'>
																	{
																		allocation.user_name
																	}
																</p>
																<p className='break-all text-xs text-muted-foreground'>
																	{
																		allocation.user_email
																	}
																</p>
																<p className='mt-1 text-xs font-medium'>
																	{shiftLabel(
																		allocation.shift,
																	)}{' '}
																	·{' '}
																	{dateLabel(
																		allocation.start_date,
																	)}{' '}
																	→{' '}
																	{dateLabel(
																		allocation.end_date,
																	)}
																</p>
															</div>
														),
													)
												) : (
													<p className='text-sm text-muted-foreground'>
														Available
													</p>
												)}
											</div>
										</article>
									))}
									{!visibleSeats.length && (
										<p className='col-span-full py-8 text-center text-sm text-muted-foreground'>
											No cubicles match this search.
										</p>
									)}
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
						<CardContent className='space-y-3'>
							{maintenance.map((item) => (
								<div
									key={item.id}
									className='flex flex-col justify-between gap-3 rounded-lg border p-4 sm:flex-row sm:items-center'
								>
									<div>
										<p className='font-medium'>
											{item.seat_identifier} ·{' '}
											{item.user_name}{' '}
											<span className='ml-2 text-xs capitalize text-muted-foreground'>
												{item.status}
											</span>
										</p>
										<p className='mt-1 text-sm text-muted-foreground'>
											{item.issue_description}
										</p>
										<p className='mt-1 text-xs text-muted-foreground'>
											{dateLabel(item.created_at)}
										</p>
									</div>
									{item.status === 'open' && (
										<Button
											size='sm'
											onClick={() =>
												void resolveMaintenance(item)
											}
										>
											Mark resolved
										</Button>
									)}
								</div>
							))}
							{!maintenance.length && (
								<p className='text-sm text-muted-foreground'>
									No maintenance requests.
								</p>
							)}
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
										render={({ field }) => (
											<FormItem>
												<FormLabel>Audience</FormLabel>
												<FormControl>
													<select
														{...field}
														className='h-10 w-full rounded-md border bg-background px-3 text-sm'
													>
														<option value=''>
															All students
														</option>
														{students
															.filter(
																(p) =>
																	p.status ===
																	'active',
															)
															.map((p) => (
																<option
																	key={p.id}
																	value={p.id}
																>
																	{p.name} ·{' '}
																	{p.email}
																</option>
															))}
													</select>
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
						<CardContent className='space-y-3'>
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
												· {dateLabel(notice.created_at)}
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
					<CardContent className='space-y-3'>
						{plans.map((plan) => (
							<PricingPlanEditor
								key={plan.id}
								plan={plan}
								onSave={(values) => savePlan(plan, values)}
							/>
						))}
						{!plans.length && (
							<p className='text-sm text-muted-foreground'>
								No pricing plans.
							</p>
						)}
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
							<div className='overflow-x-auto'>
								<table className='w-full text-left text-sm'>
									<thead>
										<tr className='border-b text-muted-foreground'>
											<th className='p-2'>Plan</th>
											<th className='p-2'>Seat</th>
											<th className='p-2'>Shift</th>
											<th className='p-2'>Dates</th>
											<th className='p-2'>Paid</th>
										</tr>
									</thead>
									<tbody>
										{studentHistory.map((entry) => (
											<tr
												key={entry.id}
												className='border-b'
											>
												<td className='p-2'>
													{entry.plan_name}
												</td>
												<td className='p-2'>
													{entry.seat_identifier}
												</td>
												<td className='p-2 capitalize'>
													{entry.shift.replace(
														'_',
														' ',
													)}
												</td>
												<td className='p-2'>
													{dateLabel(
														entry.start_date,
													)}{' '}
													–{' '}
													{dateLabel(entry.end_date)}
												</td>
												<td className='p-2'>
													{money(entry.amount_paid)}
												</td>
											</tr>
										))}
									</tbody>
								</table>
								{!studentHistory.length && (
									<p className='py-4 text-sm text-muted-foreground'>
										No subscription history.
									</p>
								)}
							</div>
						</div>
					</section>
				</div>
			)}
		</main>
	);
}
