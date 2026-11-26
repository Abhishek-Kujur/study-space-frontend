import Link from 'next/link';
import { BookOpen, Clock3 } from 'lucide-react';

export function Footer() {
	return (
		<footer className='mt-auto border-t bg-card text-sm text-muted-foreground'>
			<div className='mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6'>
				<div>
					<Link
						href='/'
						className='inline-flex items-center gap-2 font-semibold text-foreground'
					>
						<BookOpen className='h-4 w-4 text-primary' />{' '}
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
					<p className='mt-2 inline-flex items-center gap-2 text-xs'>
						<Clock3 className='h-4 w-4' /> Daily, 08:00 AM – 08:00
						PM (Weekly 2nd Half to 10:00 PM)
					</p>
				</div>
				<div>
					<h2 className='font-semibold text-foreground'>
						Quick links
					</h2>
					<div className='mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs'>
						<Link
							className='hover:text-foreground'
							href='/dashboard'
						>
							Book a cubicle
						</Link>
						<Link
							className='hover:text-foreground'
							href='/docs'
						>
							Documentation
						</Link>
						<Link
							className='hover:text-foreground'
							href='/login'
						>
							Sign in
						</Link>
					</div>
				</div>
			</div>
			<div className='border-t py-3 text-center text-xs'>
				© {new Date().getFullYear()} StudySpace.lib. All rights
				reserved.
			</div>
		</footer>
	);
}
