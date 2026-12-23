import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

const geistSans = Geist({
	variable: '--font-sans',
	subsets: ['latin'],
});

const geistMono = Geist_Mono({
	variable: '--font-mono',
	subsets: ['latin'],
});

export const metadata: Metadata = {
	title: {
		default: 'StudySpace Library — Dedicated Study Cubicle Booking',
		template: '%s | StudySpace Library',
	},
	description: 'Reserve quiet, dedicated study cubicles by day, week, or month.',
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html
			lang='en'
			suppressHydrationWarning
			className={`${geistSans.variable} ${geistMono.variable} h-full font-sans antialiased`}
		>
			<body className='min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased dark:bg-slate-950 dark:text-slate-50'>
				<Providers>
					<div className='flex min-h-screen flex-col'>
						<Navbar />
						<div className='flex flex-1 flex-col'>{children}</div>
						<Footer />
					</div>
				</Providers>
			</body>
		</html>
	);
}
