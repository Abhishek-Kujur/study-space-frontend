'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ArrowLeft, BookOpen, LoaderCircle } from 'lucide-react';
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

interface ForgotPasswordValues {
	email: string;
}

export default function ForgotPasswordPage() {
	const form = useForm<ForgotPasswordValues>({
		defaultValues: { email: '' },
	});

	const onSubmit = async ({ email }: ForgotPasswordValues) => {
		try {
			const { message } = await api.post<{ message: string }>(
				'/auth/forgot-password',
				{ email: email.trim().toLowerCase() },
			);
			toast.success(message);
		} catch (error: any) {
			toast.error(
				error.response?.data?.message ||
					error.response?.data?.error ||
					'Could not request a password reset.',
			);
		}
	};

	return (
		<main className='flex flex-1 items-center justify-center px-4 py-12'>
			<Card className='w-full max-w-md'>
				<CardHeader className='space-y-3'>
					<Link
						href='/'
						className='inline-flex items-center gap-2 text-sm font-semibold'
					>
						<BookOpen className='h-5 w-5 text-primary' />{' '}
						StudySpace.lib
					</Link>
					<CardTitle className='text-2xl'>
						Forgot your password?
					</CardTitle>
					<CardDescription>
						Enter your account email. If it matches an account,
						we’ll email you a reset link valid for 15 minutes.
					</CardDescription>
				</CardHeader>
				<Form {...form}>
					<form
						className='space-y-3'
						onSubmit={form.handleSubmit(onSubmit)}
					>
						<CardContent>
							<FormField
								control={form.control}
								name='email'
								rules={{
									required: 'Email is required.',
									pattern: {
										value: /^\S+@\S+\.\S+$/,
										message: 'Enter a valid email address.',
									},
								}}
								render={({ field }) => (
									<FormItem>
										<FormLabel>Email address</FormLabel>
										<FormControl>
											<Input
												type='email'
												autoComplete='email'
												placeholder='you@example.com'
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
								disabled={form.formState.isSubmitting}
							>
								{form.formState.isSubmitting && (
									<LoaderCircle className='mr-2 h-4 w-4 animate-spin' />
								)}
								Send reset link
							</Button>
							<Link
								href='/login'
								className='inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground'
							>
								<ArrowLeft className='h-4 w-4' /> Back to sign
								in
							</Link>
						</CardFooter>
					</form>
				</Form>
			</Card>
		</main>
	);
}
