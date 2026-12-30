'use client';

import { BookOpen, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createBlogPostAction } from '@/server/admin-actions';
import { EditableBlogCard, AdminBlogItem } from '@/components/admin/editable-blog-card';
import { useAction } from '@/hooks/use-action';

export function BlogCrudSection({ posts }: { posts: AdminBlogItem[] }) {
  const { execute: executeCreate, isPending: isCreating } = useAction({
    action: createBlogPostAction,
    mode: 'toast',
  });

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await executeCreate(formData);
    e.currentTarget.reset();
  };

  return (
    <section id="blog" className="grid gap-8 lg:grid-cols-12">
      {/* CRÉATION (Create) */}
      <div className="lg:col-span-5 h-fit rounded-2xl border border-border bg-card/80 p-6 shadow-sm transition-all duration-300 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Nouvel Article de Blog</h2>
              <p className="text-xs text-muted-foreground">
                Publication directe dans l&apos;espace Veille & Notes
              </p>
          </div>
        </div>

        <form onSubmit={handleCreate} className="space-y-3">
          <input
            name="titleFr"
            required
            placeholder="Titre de l'article (FR) *"
            className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <input
            name="excerptFr"
            required
            placeholder="Résumé court / Accroche (FR) *"
            className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <textarea
            name="contentFr"
            required
            rows={5}
            placeholder="Contenu complet de l'article (FR) *"
            className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
          />

          <div className="space-y-2.5 border-t border-border pt-3">
            <p className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Version Anglaise (Optionnelle)
            </p>
            <input
              name="titleEn"
              placeholder="Article Title (EN)"
              className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
            />
            <input
              name="excerptEn"
              placeholder="Short Excerpt (EN)"
              className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
            />
            <textarea
              name="contentEn"
              rows={3}
              placeholder="Full Article Content (EN)"
              className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>

          <input
            name="tags"
            placeholder="Tags (ex: Architecture SI, Next.js, PostgreSQL)"
            className="w-full rounded-lg border border-input bg-background px-3.5 py-2 font-mono text-sm focus:border-primary focus:outline-none"
          />

          <Button
            type="submit"
            className="w-full shadow-md shadow-primary/20 transition-all hover:shadow-lg hover:shadow-primary/30"
            isLoading={isCreating}
            loadingText="Publication…"
          >
            Publier l&apos;article
          </Button>
        </form>
      </div>

      {/* LECTURE, MODIFICATION & SUPPRESSION (Read, Update, Delete) */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Articles Publiés</h2>
          <span className="rounded-full border border-border bg-card px-3 py-1 font-mono text-xs text-muted-foreground">
            {posts.length} article{posts.length > 1 ? 's' : ''}
          </span>
        </div>

        {posts.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card/60 p-8 text-center text-sm text-muted-foreground">
            Aucun article publié pour le moment. Rédigez votre premier article à gauche !
          </div>
        ) : (
          <div className="space-y-3.5">
            {posts.map((post) => (
              <EditableBlogCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}