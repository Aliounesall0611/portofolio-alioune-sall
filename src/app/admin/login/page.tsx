'use client';

import * as React from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { loginAdminAction } from '@/server/admin-actions';
import { useAction } from '@/hooks/use-action';
import { LoadingOverlay } from '@/components/ui/loading-overlay';

const loginActionWrapper = async (formData: FormData) => {
  return loginAdminAction(null, formData);
};

export default function AdminLoginPage() {
  const { execute, isPending, error, overlayOpen, loadingMessage } = useAction({
    action: loginActionWrapper,
    mode: 'overlay',
    loadingMessage: 'Connexion en cours…',
    redirectTo: '/admin',
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await execute(formData);
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md space-y-6 rounded-xl border border-border bg-card p-8 shadow-xl">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary border border-primary/30">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Administration CMS</h1>
          <p className="text-xs font-mono text-muted-foreground">
            Accès restreint — Alioune Sall
          </p>
        </div>

        {error && (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
            {error.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Adresse e-mail</label>
            <input
              name="email"
              type="email"
              required
              defaultValue="sallalioune57@gmail.com"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Mot de passe</label>
            <input
              name="password"
              type="password"
              required
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>

          <Button type="submit" className="w-full gap-2" isLoading={isPending} loadingText="Vérification…">
            <Lock className="h-4 w-4" />
            Se connecter
          </Button>
        </form>
      </div>
      <LoadingOverlay isOpen={overlayOpen} message={loadingMessage} />
    </div>
  );
}