'use client';

import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { deleteProjectAction } from '@/server/admin-actions';

export function DeleteProjectButton({ id, title }: { id: string; title: string }) {
  return (
    <form
      action={deleteProjectAction}
      onSubmit={(e) => {
        if (!window.confirm(`Supprimer définitivement le projet « ${title} » ?`)) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        className="h-8 w-8 rounded-lg text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive"
        title="Supprimer ce projet"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </form>
  );
}

