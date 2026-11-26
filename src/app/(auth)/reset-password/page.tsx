'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
	ArrowLeft,
	LoaderCircle,
	LockKeyhole,
	Eye,
	EyeOff,
} from 'lucide-react';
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

interface ResetPasswordValues {
	new_password: string;
	confirm_password: string;
}

function ResetPasswordForm() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const token = searchParams.get('token');
	const form = useForm<ResetPasswordValues>({
		defaultValues: { new_password: '', confirm_password: '' },
	});

	const [visiblePass, setVisiblePass] = useState({
		newPass: false,
		confirmPass: false,
	});

	const onSubmit = async (values: ResetPasswordValues) => {
		if (!token) {
			toast.error(
				'This reset link is missing its token. Request a new link.',
			);
			return;
		}
		try {
			await api.post('/auth/reset-password', {
				token,
				password: values.new_password,
			});
			toast.success(
				'Password updated. You can sign in with your new password.',
			);
			router.replace('/login');
		} catch (error: any) {
			toast.error(
				error.response?.data?.message ||
					error.response?.data?.error ||
					'The reset link may be invalid or expired.',
			);
		}
	};

	return (
		<Card className='w-full max-w-md'>
			<CardHeader className='space-y-3'>
				<div className='flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary'>
					<LockKeyhole className='h-5 w-5' />
				</div>
				<CardTitle className='text-2xl'>Set a new password</CardTitle>
				<CardDescription>
					The reset link sent to your email is valid for 15 minutes.
					Choose a password with at least 8 characters.
				</CardDescription>
			</CardHeader>
			<Form {...form}>
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className='space-y-3'
				>
					<CardContent className='space-y-4'>
						{!token && (
							<p
								role='alert'
								className='text-sm text-destructive'
							>
								Reset token is missing. Request a new reset
								link.
							</p>
						)}
						<FormField
							control={form.control}
							name='new_password'
							rules={{
								required: 'New password is required.',
								minLength: {
									value: 8,
									message:
										'Password must be at least 8 characters.',
								},
							}}
							render={({ field }) => (
								<FormItem>
									<FormLabel>New password</FormLabel>
									<FormControl className='relative'>
										{visiblePass.newPass ? (
											<EyeOff
												onClick={() =>
													setVisiblePass((prev) => {
														return {
															...prev,
															newPass:
																!prev.newPass,
														};
													})
												}
												className='absolute right-4 top-2.5 h-5 w-5'
											/>
										) : (
											<Eye
												onClick={() =>
													setVisiblePass((prev) => {
														return {
															...prev,
															newPass:
																!prev.newPass,
														};
													})
												}
												className='absolute right-4 top-2.5 h-5 w-5'
											/>
										)}
										<Input
											type={
												visiblePass.newPass
													? 'text'
													: 'password'
											}
											autoComplete='new-password'
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name='confirm_password'
							rules={{
								required: 'Please confirm your password.',
								validate: (value) =>
									value === form.getValues('new_password') ||
									'Passwords do not match.',
							}}
							render={({ field }) => (
								<FormItem>
									<FormLabel>Confirm new password</FormLabel>
									<FormControl className='relative'>
										{visiblePass.confirmPass ? (
											<EyeOff
												onClick={() =>
													setVisiblePass((prev) => {
														return {
															...prev,
															confirmPass:
																!prev.confirmPass,
														};
													})
												}
												className='absolute right-4 top-2.5 h-5 w-5'
											/>
										) : (
											<Eye
												onClick={() =>
													setVisiblePass((prev) => {
														return {
															...prev,
															confirmPass:
																!prev.confirmPass,
														};
													})
												}
												className='absolute right-4 top-2.5 h-5 w-5'
											/>
										)}
										<Input
											type={
												visiblePass.confirmPass
													? 'text'
													: 'password'
											}
											autoComplete='new-password'
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</CardContent>
					<CardFooter className='flex-col gap-3'>
						<Button
							className='w-full'
							type='submit'
							disabled={!token || form.formState.isSubmitting}
						>
							{form.formState.isSubmitting && (
								<LoaderCircle className='mr-2 h-4 w-4 animate-spin' />
							)}
							Update password
						</Button>
						<Link
							href='/forgot-password'
							className='text-sm font-medium text-primary hover:underline'
						>
							Request a new reset link
						</Link>
						<Link
							href='/login'
							className='inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground'
						>
							<ArrowLeft className='h-4 w-4' /> Back to sign in
						</Link>
					</CardFooter>
				</form>
			</Form>
		</Card>
	);
}

export default function ResetPasswordPage() {
	return (
		<main className='flex flex-1 items-center justify-center px-4 py-12'>
			<Suspense
				fallback={
					<div className='text-sm text-muted-foreground'>
						Loading reset link…
					</div>
				}
			>
				<ResetPasswordForm />
			</Suspense>
		</main>
	);
}
