import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Attendance',
};

export default function StudentAttendanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
