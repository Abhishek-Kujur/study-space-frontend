'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@/components/ui/form';
import { BookOpen, Loader2, UserPlus, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

interface RegisterFormValues {
	name: string;
	email: string;
	password: string;
	confirmPassword: string;
	consentAccepted: boolean;
}

export default function RegisterPage() {
	const [passVisible, setPassVisible] = useState({
		pass: false,
		confirmPass: false,
	});
	const router = useRouter();
	const [apiError, setApiError] = useState<string | null>(null);

	const form = useForm<RegisterFormValues>({
		defaultValues: {
			name: '',
			email: '',
			password: '',
			confirmPassword: '',
			consentAccepted: false,
		},
	});

	const {
		handleSubmit,
		control,
		getValues,
		formState: { isSubmitting },
	} = form;

	const onSubmit = async (values: RegisterFormValues) => {
		setApiError(null);
		try {
			const res = (await api.post('/auth/register', {
				name: values.name.trim(),
				email: values.email.trim().toLowerCase(),
				password: values.password,
				consent_accepted: values.consentAccepted,
			})) as { data?: { message?: string } };

			const msg =
				res?.data?.message ||
				'If this email is eligible, your account has been created. Please sign in.';
			toast.success(msg);
			router.push('/login');
		} catch (error: any) {
			const msg =
				error.response?.data?.message ||
				error.response?.data?.error ||
				error.message ||
				'Registration failed. Please try again.';
			setApiError(msg);
			toast.error(msg);
		}
	};

	return (
		<div className='flex flex-1 flex-col items-center justify-center p-4 sm:p-8 bg-slate-50 dark:bg-slate-950'>
			<Link
				href='/'
				className='mb-8 flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white'
			>
				<div className='flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md'>
					<BookOpen className='h-6 w-6' />
				</div>
				<span>
					StudySpace<span className='text-indigo-600'>.lib</span>
				</span>
			</Link>

			<Card className='w-full max-w-md shadow-lg border-slate-200 dark:border-slate-800'>
				<CardHeader className='space-y-1'>
					<CardTitle className='text-2xl font-bold'>
						Create student account
					</CardTitle>
					<CardDescription>
						Join to reserve dedicated study desks, cubicles, and
						shifts
					</CardDescription>
				</CardHeader>

				<Form {...form}>
					<form onSubmit={handleSubmit(onSubmit)}>
						<CardContent className='space-y-4'>
							{apiError && (
								<div className='rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300 border border-red-200 dark:border-red-900'>
									{apiError}
								</div>
							)}

							<FormField
								control={control}
								name='name'
								rules={{
									required: 'Full name is required.',
									minLength: {
										value: 2,
										message:
											'Name must be at least 2 characters.',
									},
								}}
								render={({ field }) => (
									<FormItem>
										<FormLabel>Full Name</FormLabel>
										<FormControl>
											<Input
												type='text'
												placeholder='Abhishek Kumar'
												className='h-10'
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={control}
								name='email'
								rules={{
									required: 'Email is required.',
									pattern: {
										value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
										message:
											'Please enter a valid email address.',
									},
								}}
								render={({ field }) => (
									<FormItem>
										<FormLabel>Email Address</FormLabel>
										<FormControl>
											<Input
												type='email'
												placeholder='student@example.com'
												autoComplete='email'
												className='h-10'
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={control}
								name='password'
								rules={{
									required: 'Password is required.',
									minLength: {
										value: 8,
										message:
											'Password must be at least 8 characters.',
									},
								}}
								render={({ field }) => (
									<FormItem>
										<FormLabel>
											Password (min 8 characters)
										</FormLabel>
										<div className='relative'>
											<FormControl>
												<Input
													type={
														passVisible.pass
															? 'text'
															: 'password'
													}
													placeholder='••••••••'
													autoComplete='new-password'
													className='h-10 pr-10'
													{...field}
												/>
											</FormControl>
											<button
												type='button'
												aria-label={
													passVisible.pass
														? 'Hide password'
														: 'Show password'
												}
												aria-pressed={passVisible.pass}
												onClick={() =>
													setPassVisible((prev) => ({
														...prev,
														pass: !prev.pass,
													}))
												}
												className='absolute right-2.5 top-2 rounded p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
											>
												{passVisible.pass ? (
													<EyeOff className='h-4 w-4' />
												) : (
													<Eye className='h-4 w-4' />
												)}
											</button>
										</div>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={control}
								name='confirmPassword'
								rules={{
									required: 'Please confirm your password.',
									validate: (value) =>
										value === getValues('password') ||
										'Passwords do not match.',
								}}
								render={({ field }) => (
									<FormItem>
										<FormLabel>Confirm Password</FormLabel>
										<div className='relative'>
											<FormControl>
												<Input
													type={
														passVisible.confirmPass
															? 'text'
															: 'password'
													}
													placeholder='••••••••'
													autoComplete='new-password'
													className='h-10 pr-10'
													{...field}
												/>
											</FormControl>
											<button
												type='button'
												aria-label={
													passVisible.confirmPass
														? 'Hide confirm password'
														: 'Show confirm password'
												}
												aria-pressed={
													passVisible.confirmPass
												}
												onClick={() =>
													setPassVisible((prev) => ({
														...prev,
														confirmPass:
															!prev.confirmPass,
													}))
												}
												className='absolute right-2.5 top-2 rounded p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
											>
												{passVisible.confirmPass ? (
													<EyeOff className='h-4 w-4' />
												) : (
													<Eye className='h-4 w-4' />
												)}
											</button>
										</div>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={control}
								name='consentAccepted'
								rules={{
									validate: (v) =>
										v === true ||
										'Please accept the privacy notice to continue.',
								}}
								render={({ field }) => (
									<FormItem>
										<div className='flex items-start gap-2.5'>
											<FormControl>
												<input
													id='privacy-consent'
													type='checkbox'
													checked={field.value}
													onChange={(e) =>
														field.onChange(
															e.target.checked,
														)
													}
													className='mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500'
												/>
											</FormControl>
											<label
												htmlFor='privacy-consent'
												className='text-xs leading-relaxed text-slate-600 dark:text-slate-400'
											>
												I consent to StudySpace Library
												storing my name, email, and
												booking history solely to manage
												my study seat reservations,
												under the{' '}
												<Link
													href='/privacy'
													className='font-medium text-indigo-600 underline hover:text-indigo-700 dark:text-indigo-400'
												>
													DPDP Act 2023 privacy notice
												</Link>
												. You may export or erase your
												account at any time.
											</label>
										</div>
										<FormMessage />
									</FormItem>
								)}
							/>
						</CardContent>

						<CardFooter className='flex flex-col gap-4 mt-5'>
							<Button
								type='submit'
								disabled={isSubmitting}
								className='w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white font-medium'
							>
								{isSubmitting ? (
									<>
										<Loader2 className='mr-2 h-4 w-4 animate-spin' />
										Creating account...
									</>
								) : (
									<>
										<UserPlus className='mr-2 h-4 w-4' />
										Create Account
									</>
								)}
							</Button>

							<p className='text-center text-sm text-slate-500 dark:text-slate-400'>
								Already have an account?{' '}
								<Link
									href='/login'
									className='font-medium text-indigo-600 hover:underline dark:text-indigo-400'
								>
									Sign in here
								</Link>
							</p>
						</CardFooter>
					</form>
				</Form>
			</Card>
		</div>
	);
}
