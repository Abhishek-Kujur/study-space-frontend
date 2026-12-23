import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Libraries',
};

export default function AdminLibrariesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
