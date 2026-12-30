'use client';

import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { deleteProjectAction } from '@/server/admin-actions';
import { useAction } from '@/hooks/use-action';

export function DeleteProjectButton({ id, title }: { id: string; title: string }) {
  const { execute, isPending } = useAction({
    action: deleteProjectAction,
    mode: 'toast',
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    if (!window.confirm(`Supprimer définitivement le projet « ${title} » ?`)) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await execute(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="hidden" name="id" value={id} />
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        className="h-8 w-8 rounded-lg text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive"
        title="Supprimer ce projet"
        isLoading={isPending}
        loadingText="Suppression…"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </form>
  );
}