'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/context/AuthContext';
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
import { BookOpen, Loader2, ArrowRight, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

interface LoginFormValues {
	email: string;
	password: string;
}

function getSafeRedirect(raw: string | null): string | null {
	if (!raw) return null;
	// Only allow relative same-origin paths (blocks open redirects like //evil.com)
	if (!raw.startsWith('/') || raw.startsWith('//')) return null;
	return raw;
}

function LoginPageContent() {
	const [passVisible, setPassVisible] = useState(false);
	const router = useRouter();
	const searchParams = useSearchParams();
	const redirectParam = getSafeRedirect(searchParams.get('redirect'));
	const { login } = useAuth();
	const [apiError, setApiError] = useState<string | null>(null);

	const form = useForm<LoginFormValues>({
		defaultValues: { email: '', password: '' },
	});

	const {
		handleSubmit,
		control,
		formState: { isSubmitting },
	} = form;

	const onSubmit = async (values: LoginFormValues) => {
		setApiError(null);
		try {
			const user = await login(values.email.trim(), values.password);
			toast.success(`Welcome back, ${user.name}!`);

			// UX2: Return user to requested protected path if safe, else role default
			if (redirectParam) {
				router.push(redirectParam);
			} else if (user.role === 'admin' || user.role === 'manager') {
				router.push('/admin');
			} else {
				router.push('/dashboard');
			}
		} catch (error: any) {
			const msg =
				error.response?.data?.message ||
				error.message ||
				'Login failed. Please check your credentials.';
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

			<Card className='w-full max-w-md shadow-lg border-slate-200 dark:border-slate-800 '>
				<CardHeader className='space-y-1'>
					<CardTitle className='text-2xl font-bold'>
						Sign in
					</CardTitle>
					<CardDescription>
						Enter your email and password to access your study space
						account
					</CardDescription>
					{redirectParam && (
						<div
							role='status'
							className='mt-3 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200'
						>
							Please sign in to continue to{' '}
							<span className='font-medium'>{redirectParam}</span>.
						</div>
					)}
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
										<FormLabel>Email</FormLabel>
										<FormControl>
											<Input
												type='email'
												placeholder='name@example.com'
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
								rules={{ required: 'Password is required.' }}
								render={({ field }) => (
									<FormItem>
										<div className='flex justify-between'>
											<FormLabel>Password</FormLabel>
											<Link
												href='/forgot-password'
												className='text-sm font-medium text-primary hover:underline'
											>
												Forgot password?
											</Link>
										</div>
										<div className='relative'>
											<FormControl>
												<Input
													type={
														passVisible
															? 'text'
															: 'password'
													}
													placeholder='••••••••'
													autoComplete='current-password'
													className='h-10 pr-10'
													{...field}
												/>
											</FormControl>
											<button
												type='button'
												aria-label={
													passVisible
														? 'Hide password'
														: 'Show password'
												}
												aria-pressed={passVisible}
												onClick={() =>
													setPassVisible(
														(prev) => !prev,
													)
												}
												className='absolute right-2.5 top-2 rounded p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
											>
												{passVisible ? (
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
							<Button
								type='submit'
								disabled={isSubmitting}
								className='w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white font-medium'
							>
								{isSubmitting ? (
									<>
										<Loader2 className='mr-2 h-4 w-4 animate-spin' />
										Signing in...
									</>
								) : (
									<>
										Sign In
										<ArrowRight className='ml-2 h-4 w-4' />
									</>
								)}
							</Button>
						</CardContent>
					</form>
				</Form>
				<CardFooter className='flex flex-col gap-4'>
					<p className='text-center text-sm text-slate-500 dark:text-slate-400'>
						Don&apos;t have an account?{' '}
						<Link
							href='/register'
							className='font-medium text-indigo-600 hover:underline dark:text-indigo-400'
						>
							Sign up as a student
						</Link>
					</p>
				</CardFooter>
			</Card>
		</div>
	);
}

export default function LoginPage() {
	return (
		<Suspense fallback={null}>
			<LoginPageContent />
		</Suspense>
	);
}
