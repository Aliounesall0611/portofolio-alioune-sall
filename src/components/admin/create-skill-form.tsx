'use client';

import { Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createSkillAction } from '@/server/admin-actions';
import { useAction } from '@/hooks/use-action';

interface CreateSkillFormProps {
  skillCategories: Array<{
    id: string;
    titleFr: string;
    skills: Array<{ id: string; name: string }>;
  }>;
}

export function CreateSkillForm({ skillCategories }: CreateSkillFormProps) {
  const { execute, isPending } = useAction({
    action: createSkillAction,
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
          <Layers className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Compétences & Outils appris</h2>
          <p className="text-xs text-muted-foreground">
            Ajoutez un outil à un domaine pour mettre à jour le carrousel
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-2.5 sm:grid-cols-12">
        <select
          name="categoryId"
          required
          className="sm:col-span-6 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
        >
          {skillCategories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.titleFr}
            </option>
          ))}
        </select>
        <input
          name="name"
          required
          placeholder="Outil (ex: Docker, GraphQL...)"
          className="sm:col-span-4 rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm focus:border-primary focus:outline-none"
        />
        <Button type="submit" size="sm" className="sm:col-span-2" isLoading={isPending} loadingText="Ajout…">
          Ajouter
        </Button>
      </form>
    </div>
  );
}