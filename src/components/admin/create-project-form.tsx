'use client';

import { Plus, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createProjectAction } from '@/server/admin-actions';
import { useAction } from '@/hooks/use-action';

export function CreateProjectForm() {
  const { execute, isPending } = useAction({
    action: createProjectAction,
    mode: 'toast',
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await execute(formData);
    e.currentTarget.reset();
  };

  return (
    <div className="lg:col-span-5 h-fit rounded-2xl border border-border bg-card/80 p-6 shadow-sm transition-all duration-300 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Plus className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Nouveau Projet</h2>
          <p className="text-xs text-muted-foreground">
            Publication directe dans le carrousel
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <input
          name="titleFr"
          required
          placeholder="Titre du projet (FR) *"
          className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
        />
        <input
          name="subtitleFr"
          required
          placeholder="Sous-titre / Accroche (FR) *"
          className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
        />
        <textarea
          name="descriptionFr"
          required
          rows={3}
          placeholder="Description technique (FR) *"
          className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
        />

        <div className="space-y-3 border-t border-border pt-3">
          <p className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Traduction Anglaise (Optionnelle)
          </p>
          <input
            name="titleEn"
            placeholder="Project Title (EN)"
            className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <input
            name="subtitleEn"
            placeholder="Subtitle / Tagline (EN)"
            className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <input
            name="year"
            defaultValue="2026"
            placeholder="Année"
            className="w-full rounded-lg border border-input bg-background px-3.5 py-2 font-mono text-sm focus:border-primary focus:outline-none"
          />
          <input
            name="githubUrl"
            placeholder="Lien GitHub"
            className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>

        <input
          name="demoUrl"
          type="url"
          placeholder="Lien Démo en direct (optionnel, ex: https://...)"
          className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
        />

        <input
          name="stack"
          placeholder="Technologies (ex: Next.js, Prisma, PostgreSQL)"
          className="w-full rounded-lg border border-input bg-background px-3.5 py-2 font-mono text-sm focus:border-primary focus:outline-none"
        />

        <input
          name="imageUrl"
          placeholder="URL de l'image (ex: /portofolio.png)"
          className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
        />

        <Button
          type="submit"
          className="w-full shadow-md shadow-primary/20 transition-all hover:shadow-lg hover:shadow-primary/30"
          isLoading={isPending}
          loadingText="Publication…"
        >
          Publier le projet
        </Button>
      </form>
    </div>
  );
}