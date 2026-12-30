'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ExternalLink,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { updateBlogPostAction, deleteBlogPostAction } from '@/server/admin-actions';
import { useAction } from '@/hooks/use-action';

export interface AdminBlogItem {
  id: string;
  slug: string;
  tags: string[];
  titleFr: string;
  excerptFr: string;
  contentFr: string;
  titleEn: string | null;
  excerptEn: string | null;
  contentEn: string | null;
  createdAt: Date;
}

export function EditableBlogCard({ post }: { post: AdminBlogItem }) {
  const [editing, setEditing] = React.useState(false);
  const hasEn = Boolean(post.titleEn && post.contentEn);

  const { execute: executeUpdate, isPending: isUpdating } = useAction({
    action: updateBlogPostAction,
    mode: 'inline',
  });

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await executeUpdate(formData);
    setEditing(false);
  };

  if (editing) {
    return (
      <form
        onSubmit={handleUpdate}
        className="space-y-3 rounded-2xl border border-primary/60 bg-card p-5 shadow-lg shadow-primary/10"
      >
        <input type="hidden" name="id" value={post.id} />

        <div className="flex items-center justify-between border-b border-border pb-2">
          <span className="font-mono text-xs font-semibold text-primary">
            Édition : {post.titleFr}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setEditing(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <input
            name="titleFr"
            required
            defaultValue={post.titleFr}
            placeholder="Titre (FR)"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <input
            name="titleEn"
            defaultValue={post.titleEn || ''}
            placeholder="Title (EN)"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>

        <input
          name="excerptFr"
          required
          defaultValue={post.excerptFr}
          placeholder="Résumé court (FR)"
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
        />

        <textarea
          name="contentFr"
          required
          rows={5}
          defaultValue={post.contentFr}
          placeholder="Contenu complet (FR)"
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
        />

        <input
          name="excerptEn"
          defaultValue={post.excerptEn || ''}
          placeholder="Short excerpt (EN)"
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
        />

        <textarea
          name="contentEn"
          rows={4}
          defaultValue={post.contentEn || ''}
          placeholder="Full content (EN)"
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
        />

        <input
          name="tags"
          defaultValue={post.tags.join(', ')}
          placeholder="Tags (ex: Architecture SI, Next.js)"
          className="w-full rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm focus:border-primary focus:outline-none"
        />

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" size="sm" onClick={() => setEditing(false)}>
            Annuler
          </Button>
          <Button type="submit" size="sm" className="gap-1.5" isLoading={isUpdating} loadingText="Enregistrement…">
            <Check className="h-4 w-4" />
            Enregistrer
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="group flex items-start justify-between gap-4 rounded-2xl border border-border bg-card/80 p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-bold text-foreground transition-colors group-hover:text-primary">
            {post.titleFr}
          </h3>
          <span className="font-mono text-[11px] text-muted-foreground">
            {new Date(post.createdAt).toLocaleDateString('fr-FR')}
          </span>
          {hasEn ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[10px] text-primary">
              <CheckCircle2 className="h-3 w-3" /> FR + EN
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-500">
              <AlertCircle className="h-3 w-3" /> EN manquant
            </span>
          )}
        </div>
        <p className="line-clamp-2 text-xs text-muted-foreground">{post.excerptFr}</p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded border border-border bg-background/80 px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setEditing(true)}
          className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary"
          title="Modifier"
        >
          <Pencil className="h-4 w-4" />
        </Button>
        <Button
          asChild
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary"
          title="Lire sur le site"
        >
          <Link href={`/fr/blog/${post.slug}`} target="_blank">
            <ExternalLink className="h-4 w-4" />
          </Link>
        </Button>
        <form action={deleteBlogPostAction}>
          <input type="hidden" name="id" value={post.id} />
          <Button
            type="submit"
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive"
            title="Supprimer"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}