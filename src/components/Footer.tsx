'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Clock3 } from 'lucide-react';
import { api } from '@/lib/api';
import {
	DEFAULT_SHIFT_HOURS,
	type PublicPricingPlan,
	summarizePricingPlans,
} from '@/lib/shiftHours';

export function Footer() {
	const [hours, setHours] = useState<{
		fullDay: string;
		firstHalf: string;
		secondHalf: string;
	}>({
		fullDay: DEFAULT_SHIFT_HOURS.full,
		firstHalf: DEFAULT_SHIFT_HOURS.first_half,
		secondHalf: DEFAULT_SHIFT_HOURS.second_half,
	});

	useEffect(() => {
		let active = true;
		api.get<{ plans: PublicPricingPlan[] }>('/pricing-plans')
			.then((res) => {
				if (
					!active ||
					!Array.isArray(res.plans) ||
					res.plans.length === 0
				)
					return;
				const summary = summarizePricingPlans(res.plans);
				setHours({
					fullDay: summary.fullDayHours,
					firstHalf: summary.firstHalfHours,
					secondHalf: summary.secondHalfHours,
				});
			})
			.catch(() => {
				// Keep clean default shift hours if backend is unreachable during SSR/boot
			});
		return () => {
			active = false;
		};
	}, []);

	return (
		<footer className='mt-auto border-t bg-card text-sm text-muted-foreground'>
			<div className='mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6'>
				<div>
					<Link
						href='/'
						className='inline-flex items-center gap-2 font-semibold text-foreground'
					>
						<BookOpen className='h-4 w-4 text-primary' />
						StudySpace.lib
					</Link>
					<p className='mt-2 max-w-xs text-xs'>
						A quiet cubicle, a clear plan, and room to focus.
					</p>
				</div>
				<div>
					<h2 className='font-semibold text-foreground'>
						Library hours
					</h2>
					<div className='mt-2 space-y-1 text-xs'>
						<p className='inline-flex items-center gap-2'>
							<Clock3 className='h-4 w-4 shrink-0' />
							<span>Full Day: {hours.fullDay}</span>
						</p>
						<p className='pl-6 text-[11px] text-muted-foreground'>
							1st Half: {hours.firstHalf} · 2nd Half:{' '}
							{hours.secondHalf}
						</p>
					</div>
				</div>
				<div>
					<h2 className='font-semibold text-foreground'>
						Quick links
					</h2>
					<div className='mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs'>
						<Link
							className='hover:text-foreground'
							href='/dashboard/book'
						>
							Book a cubicle
						</Link>
						<Link
							className='hover:text-foreground'
							href='/login'
						>
							Sign in
						</Link>
						<Link
							className='hover:text-foreground'
							href='/privacy'
						>
							Privacy notice
						</Link>
					</div>
				</div>
			</div>
			<div className='border-t px-4 py-3 text-center text-xs'>
				© {new Date().getFullYear()} StudySpace.lib. All rights
				reserved.
			</div>
		</footer>
	);
}
