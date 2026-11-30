'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function StudentDashboardIndexPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/passes');
  }, [router]);

  return (
    <div className="flex min-h-[30vh] items-center justify-center text-sm text-muted-foreground">
      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      <span>Loading your passes…</span>
    </div>
  );
}
