'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Download, Loader2, ShieldAlert, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { meApi } from '@/lib/endpoints';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export default function StudentPrivacyPage() {
  const router = useRouter();
  const { logout } = useAuth();
  const [exporting, setExporting] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const data = await meApi.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `studyspace-my-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success('Your data export has been downloaded.');
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { error?: string } } }).response?.data
          ?.error || 'Could not export your data.';
      toast.error(msg);
    } finally {
      setExporting(false);
    }
  };

  const handleErase = async () => {
    if (confirmText.trim() !== 'DELETE') return;
    setDeleting(true);
    try {
      await meApi.eraseAccount();
      toast.success('Your account has been erased and anonymized.');
      logout();
      router.replace('/');
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { error?: string } } }).response?.data
          ?.error || 'Could not erase your account.';
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Download className="h-5 w-5 text-indigo-600" />
            <span>Export My Personal Data</span>
          </CardTitle>
          <CardDescription>
            Download a JSON copy of your profile, reservations, wallet ledger,
            and attendance records under the DPDP Act 2023. Read our{' '}
            <Link
              href="/privacy"
              className="font-medium text-indigo-600 underline dark:text-indigo-400"
            >
              privacy notice
            </Link>
            .
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            type="button"
            disabled={exporting}
            onClick={() => void handleExport()}
            className="min-h-10 gap-2"
          >
            {exporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Preparing export…</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                <span>Download My Data (JSON)</span>
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-destructive">
            <ShieldAlert className="h-5 w-5" />
            <span>Erase My Account</span>
          </CardTitle>
          <CardDescription>
            This permanently anonymizes your name, email, and login credentials
            while preserving required anonymized financial records. You will be
            signed out immediately.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-sm space-y-2">
            <label
              htmlFor="confirm-erase-input"
              className="block text-sm font-medium"
            >
              Type <strong>DELETE</strong> to confirm account erasure
            </label>
            <Input
              id="confirm-erase-input"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              autoComplete="off"
            />
          </div>
          <Button
            type="button"
            variant="destructive"
            disabled={confirmText.trim() !== 'DELETE' || deleting}
            onClick={() => void handleErase()}
            className="min-h-10 gap-2"
          >
            {deleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Erasing account…</span>
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" />
                <span>Permanently Erase Account</span>
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
