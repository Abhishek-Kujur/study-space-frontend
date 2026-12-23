import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy & Data',
};

export default function StudentPrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
