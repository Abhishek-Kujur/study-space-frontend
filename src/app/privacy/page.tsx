import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Privacy Notice',
};

export default function PrivacyPage() {
  return (
    <main className='mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6'>
      <Card>
        <CardHeader>
          <CardTitle className='text-2xl font-bold'>Privacy Notice</CardTitle>
          <p className='text-sm text-muted-foreground'>
            StudySpace Library — DPDP Act 2023 notice
          </p>
        </CardHeader>
        <CardContent className='space-y-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300'>
          <section className='space-y-1.5'>
            <h2 className='font-semibold text-foreground'>What we collect</h2>
            <p>
              We collect only the information needed to manage your study cubicle
              reservations: your name, email address, account credentials (stored
              as salted bcrypt hashes), booking history, and wallet transaction
              records.
            </p>
          </section>

          <section className='space-y-1.5'>
            <h2 className='font-semibold text-foreground'>How we protect it</h2>
            <p>
              Seat availability views for students never expose other students&apos;
              names or email addresses. Staff actions affecting accounts, closures,
              and payouts are recorded in an audit log.
            </p>
          </section>

          <section className='space-y-1.5'>
            <h2 className='font-semibold text-foreground'>Your rights (export &amp; erasure)</h2>
            <p>
              Under the Digital Personal Data Protection (DPDP) Act 2023, you may
              export your personal data or request erasure (anonymization) of your
              account at any time while signed in. Financial records required for
              accounting are retained in anonymized form.
            </p>
          </section>

          <div className='pt-2'>
            <Link
              href='/register'
              className='text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400'
            >
              Return to registration
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
