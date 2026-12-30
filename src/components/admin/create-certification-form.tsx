'use client';

import { Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createCertificationAction } from '@/server/admin-actions';
import { useAction } from '@/hooks/use-action';

export function CreateCertificationForm() {
  const { execute, isPending } = useAction({
    action: createCertificationAction,
    mode: 'toast',
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await execute(formData);
    e.currentTarget.reset();
  };

  return (
    <div className="rounded-2xl border border-border bg-card/80 p-6 shadow-sm space-y-5 transition-all duration-300 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Award className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Certifications & Accréditations</h2>
          <p className="text-xs text-muted-foreground">
            Enregistrez vos nouvelles certifications obtenues
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <input
            name="titleFr"
            required
            placeholder="Titre certification (FR) *"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <input
            name="titleEn"
            placeholder="Title (EN - optionnel)"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>
        <div className="grid gap-2.5 sm:grid-cols-3">
          <input
            name="issuer"
            required
            placeholder="Organisme (ex: AWS, Cisco) *"
            className="sm:col-span-2 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <input
            name="year"
            defaultValue="2026"
            placeholder="Année"
            className="rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm focus:border-primary focus:outline-none"
          />
        </div>
        <input
          name="verifyUrl"
          placeholder="Lien de vérification (URL - optionnel)"
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
        />
        <Button type="submit" size="sm" className="w-full" isLoading={isPending} loadingText="Enregistrement…">
          Enregistrer la certification
        </Button>
      </form>
    </div>
  );
}