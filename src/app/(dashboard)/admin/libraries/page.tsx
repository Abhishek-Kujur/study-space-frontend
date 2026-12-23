'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Building2, Loader2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { librariesApi } from '@/lib/endpoints';
import type { LibraryDto } from '@/types/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAdminPortal } from '../_components/AdminPortalContext';
import { errorMessage } from '../_components/admin-types';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function AdminLibrariesPage() {
  const { isAdmin } = useAdminPortal();
  const [libraries, setLibraries] = useState<LibraryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [city, setCity] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [creating, setCreating] = useState(false);

  const loadLibraries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await librariesApi.list();
      setLibraries(res.libraries);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLibraries();
  }, [loadLibraries]);

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !slug.trim()) {
      toast.error('Library name and slug are required.');
      return;
    }
    setCreating(true);
    try {
      await librariesApi.create({
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        city: city.trim() || undefined,
      });
      toast.success('Library branch created.');
      setName('');
      setSlug('');
      setCity('');
      setSlugEdited(false);
      await loadLibraries();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setCreating(false);
    }
  };

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          Only administrators can manage library branches.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Plus className="h-5 w-5 text-indigo-600" />
            <span>Add Library Branch</span>
          </CardTitle>
          <CardDescription>
            Register a new multi-tenant study library branch (all changes are
            logged in the audit log).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleCreate}
            className="grid gap-4 md:grid-cols-[1.5fr_1.2fr_1fr_auto] md:items-end"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="lib-name"
                className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Library Name
              </label>
              <Input
                id="lib-name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!slugEdited) setSlug(slugify(e.target.value));
                }}
                placeholder="e.g. North Wing Reading Room"
                className="min-h-10"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="lib-slug"
                className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Slug
              </label>
              <Input
                id="lib-slug"
                value={slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(e.target.value);
                }}
                placeholder="north-wing"
                className="min-h-10 font-mono text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="lib-city"
                className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                City (Optional)
              </label>
              <Input
                id="lib-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Bengaluru"
                className="min-h-10"
              />
            </div>
            <Button
              type="submit"
              disabled={creating}
              className="min-h-10 gap-2 bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {creating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              <span>Create</span>
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Building2 className="h-5 w-5 text-indigo-600" />
            <span>Active Libraries</span>
          </CardTitle>
          <CardDescription>
            Configured branches in this StudySpace deployment.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Loading libraries…</span>
            </div>
          ) : libraries.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No active libraries found.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {libraries.map((lib) => (
                <div
                  key={lib.id}
                  className="flex items-center justify-between gap-3 rounded-lg border p-4"
                >
                  <div className="space-y-1">
                    <p className="font-semibold">{lib.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {lib.slug}
                      {lib.city ? ` · ${lib.city}` : ''}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    ID #{lib.id}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
