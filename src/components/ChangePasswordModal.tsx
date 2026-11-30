'use client';

import { useState, type MouseEvent } from 'react';
import { useForm } from 'react-hook-form';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@/components/ui/form';
import toast from 'react-hot-toast';
import { Eye, EyeOff } from 'lucide-react';
import { createPortal } from 'react-dom';

type ChangePasswordValues = {
	currentPassword: string;
	newPassword: string;
	confirmPassword: string;
};

export function ChangePasswordModal({
	triggerClassName,
	onOpenTrigger,
}: {
	triggerClassName?: string;
	onOpenTrigger?: () => void;
} = {}) {
	const [passVisible, setPassVisible] = useState({
		currPass: false,
		newPass: false,
		confirmPass: false,
	});
	const [open, setOpen] = useState(false);
	const form = useForm<ChangePasswordValues>({
		defaultValues: {
			currentPassword: '',
			newPassword: '',
			confirmPassword: '',
		},
	});
	const currentPassword = form.watch('currentPassword');

	const submit = form.handleSubmit(
		async ({ currentPassword, newPassword }) => {
			try {
				await api.post('/auth/change-password', {
					currentPassword,
					newPassword,
				});
				toast.success('Password changed successfully.');
				form.reset();
				setOpen(false);
			} catch (error: unknown) {
				const response = (
					error as {
						response?: {
							status?: number;
							data?: { message?: string; error?: string };
						};
					}
				).response;
				const message =
					response?.data?.message || response?.data?.error;
				if (response?.status === 401)
					toast.error(
						message ||
							'Current password is incorrect. Please check it and try again.',
					);
				else if (response?.status === 400 || response?.status === 422)
					toast.error(
						message ||
							'Please review the password requirements and try again.',
					);
				else
					toast.error(
						message ||
							'Could not change your password. Please try again.',
					);
			}
		},
	);

	function handleOutsideClick(event: MouseEvent<HTMLDivElement>) {
		if (event.target === event.currentTarget) {
			setOpen(false);
		}
	}

	return (
		<>
			<Button
				type='button'
				variant='ghost'
				size='sm'
				className={triggerClassName}
				onClick={() => {
					onOpenTrigger?.();
					setOpen(true);
				}}
			>
				Change password
			</Button>
			{open &&
				createPortal(
					<div
						className='fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4'
						onClick={handleOutsideClick}
					>
						<section
							role='dialog'
							aria-modal='true'
							aria-labelledby='change-password-title'
							className='max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border bg-background shadow-xl'
						>
							<div className='border-b p-5'>
								<h2
									id='change-password-title'
									className='text-lg font-semibold'
								>
									Change password
								</h2>
								<p className='mt-1 text-sm text-muted-foreground'>
									Choose a new password with at least 8
									characters.
								</p>
							</div>
							<Form {...form}>
								<form
									onSubmit={submit}
									className='space-y-4 p-5'
								>
									<FormField
										control={form.control}
										name='currentPassword'
										rules={{
											required:
												'Current password is required',
										}}
										render={({ field }) => (
											<FormItem>
												<FormLabel>
													Current Password
												</FormLabel>
												<div className='relative'>
													<FormControl>
														<Input
															{...field}
															type={
																passVisible.currPass
																	? 'text'
																	: 'password'
															}
															autoComplete='current-password'
														/>
													</FormControl>
													<Button
														type='button'
														variant='ghost'
														aria-label={
															passVisible.currPass
																? 'Hide password'
																: 'Show password'
														}
														onClick={() =>
															setPassVisible(
																(prev) => ({
																	...prev,
																	currPass:
																		!prev.currPass,
																}),
															)
														}
														className='absolute inset-y-0 right-0 flex w-11 items-center justify-center'
													>
														{passVisible.currPass ? (
															<EyeOff className='h-5 w-5' />
														) : (
															<Eye className='h-5 w-5' />
														)}
													</Button>
												</div>
												<FormMessage />
											</FormItem>
										)}
									/>
									<FormField
										control={form.control}
										name='newPassword'
										rules={{
											required:
												'New password is required',
											minLength: {
												value: 8,
												message:
													'Use at least 8 characters',
											},
											validate: (value) =>
												value !== currentPassword ||
												'New password must be different from your current password',
										}}
										render={({ field }) => (
											<FormItem>
												<FormLabel>
													New Password
												</FormLabel>
												<div className='relative'>
													<FormControl>
														<Input
															{...field}
															type={
																passVisible.newPass
																	? 'text'
																	: 'password'
															}
															autoComplete='new-password'
														/>
													</FormControl>
													<Button
														type='button'
														variant='ghost'
														aria-label={
															passVisible.newPass
																? 'Hide password'
																: 'Show password'
														}
														onClick={() =>
															setPassVisible(
																(prev) => ({
																	...prev,
																	newPass:
																		!prev.newPass,
																}),
															)
														}
														className='absolute inset-y-0 right-0 flex w-11 items-center justify-center'
													>
														{passVisible.newPass ? (
															<EyeOff className='h-5 w-5' />
														) : (
															<Eye className='h-5 w-5' />
														)}
													</Button>
												</div>
												<FormMessage />
											</FormItem>
										)}
									/>
									<FormField
										control={form.control}
										name='confirmPassword'
										rules={{
											required:
												'Confirm your new password',
											validate: (value) =>
												value ===
													form.watch('newPassword') ||
												'Passwords do not match',
										}}
										render={({ field }) => (
											<FormItem>
												<FormLabel>
													Confirm New Password
												</FormLabel>
												<div className='relative'>
													<FormControl>
														<Input
															{...field}
															type={
																passVisible.confirmPass
																	? 'text'
																	: 'password'
															}
															autoComplete='new-password'
														/>
													</FormControl>
													<Button
														type='button'
														variant='ghost'
														aria-label={
															passVisible.confirmPass
																? 'Hide password'
																: 'Show password'
														}
														onClick={() =>
															setPassVisible(
																(prev) => ({
																	...prev,
																	confirmPass:
																		!prev.confirmPass,
																}),
															)
														}
														className='absolute inset-y-0 right-0 flex w-11 items-center justify-center'
													>
														{passVisible.confirmPass ? (
															<EyeOff className='h-5 w-5' />
														) : (
															<Eye className='h-5 w-5' />
														)}
													</Button>
												</div>
												<FormMessage />
											</FormItem>
										)}
									/>
									<div className='flex justify-end gap-2 pt-2'>
										<Button
											type='button'
											variant='outline'
											onClick={() => {
												form.reset();
												setOpen(false);
											}}
										>
											Cancel
										</Button>
										<Button
											type='submit'
											disabled={
												form.formState.isSubmitting
											}
										>
											{form.formState.isSubmitting
												? 'Saving…'
												: 'Save password'}
										</Button>
									</div>
								</form>
							</Form>
						</section>
					</div>,
					document.body,
				)}
		</>
	);
}
