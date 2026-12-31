'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { loadMoreBlogPostsAction } from '@/server/admin-actions';
import { useAction } from '@/hooks/use-action';
import { BookOpen, ArrowUpRight, Calendar, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BlogPost {
  id: string;
  slug: string;
  titleFr: string;
  titleEn: string | null;
  excerptFr: string;
  excerptEn: string | null;
  tags: string[];
  createdAt: Date;
}

interface BlogPostsClientProps {
  initialPosts: BlogPost[];
  locale: 'fr' | 'en';
}

export default function BlogPostsClient({ initialPosts, locale }: BlogPostsClientProps) {
  const t = useTranslations('Blog');
  const [posts, setPosts] = React.useState<BlogPost[]>(initialPosts);
  const [cursor, setCursor] = React.useState<string | null>(
    initialPosts.length > 0 ? initialPosts[initialPosts.length - 1].id : null
  );
  const [hasMore, setHasMore] = React.useState(initialPosts.length >= 10);

  const { execute, isPending } = useAction({
    action: loadMoreBlogPostsAction,
    mode: 'toast',
    onSuccess: (result) => {
      if (result?.items) {
        setPosts((prev) => [...prev, ...result.items]);
        setCursor(result.nextCursor);
        setHasMore(result.hasMore);
      }
    },
  });

  const handleLoadMore = async () => {
    if (cursor && hasMore) {
      await execute(cursor);
    }
  };

  if (posts.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card/60 p-10 text-center text-sm text-muted-foreground">
        {t('noArticles')}
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2" id="blog-posts-grid">
        {posts.map((post) => {
          const title = locale === 'en' && post.titleEn ? post.titleEn : post.titleFr;
          const excerpt = locale === 'en' && post.excerptEn ? post.excerptEn : post.excerptFr;
          return (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-border bg-card/80 p-6 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/10"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2 font-mono text-xs text-primary">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>
                    {new Date(post.createdAt).toLocaleDateString(
                      locale === 'fr' ? 'fr-FR' : 'en-US'
                    )}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-foreground transition-colors group-hover:text-primary">
                  {title}
                </h2>
                <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                  {excerpt}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {post.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-border bg-background px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                  {t('read')}
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {hasMore && (
        <div className="mt-10 text-center">
          <form action={handleLoadMore}>
            <Button
              type="submit"
              variant="outline"
              size="lg"
              className="gap-2 min-w-[280px]"
              isLoading={isPending}
              loadingText={t('loading')}
            >
              {t('loadMore')}
              <ChevronDown className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </>
  );
}