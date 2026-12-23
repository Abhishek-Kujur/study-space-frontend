import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Attendance Logs',
};

export default function AdminAttendanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
