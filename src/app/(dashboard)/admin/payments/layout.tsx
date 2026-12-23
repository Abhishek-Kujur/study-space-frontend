import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pending Payments',
};

export default function AdminPaymentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
