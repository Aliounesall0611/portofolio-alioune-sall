'use client';

import * as React from 'react';
import { Link } from '@/i18n/navigation';
import { ArrowUpRight, ChevronLeft, ChevronRight, Calendar, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { BlogPost } from '@/lib/types';

export function BlogPostsCarousel({
  posts,
  locale,
  autoPlay = true,
  interval = 5000,
}: {
  posts: BlogPost[];
  locale: 'fr' | 'en';
  autoPlay?: boolean;
  interval?: number;
}) {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const [isExpandedMobile, setIsExpandedMobile] = React.useState(false);

  const total = posts.length;

  const goToPrev = React.useCallback(() => {
    setIsExpandedMobile(false);
    setCurrentIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
  }, [total]);

  const goToNext = React.useCallback(() => {
    setIsExpandedMobile(false);
    setCurrentIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
  }, [total]);

  React.useEffect(() => {
    if (!autoPlay || isPaused || isExpandedMobile || total <= 1) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;
    const timer = setInterval(goToNext, interval);
    return () => clearInterval(timer);
  }, [autoPlay, isPaused, isExpandedMobile, total, goToNext, interval]);

  if (total === 0) return null;

  const post = posts[currentIndex];
  const title = locale === 'en' && post.titleEn ? post.titleEn : post.titleFr;
  const excerpt = locale === 'en' && post.excerptEn ? post.excerptEn : post.excerptFr;
  const formattedDate = new Date(post.createdAt).toLocaleDateString(
    locale === 'fr' ? 'fr-FR' : 'en-US',
    { day: 'numeric', month: 'long', year: 'numeric' }
  );

  return (
    <div
      className="mx-auto max-w-4xl space-y-5"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* CARTE ARTICLE */}
      <article
        onClick={(e: React.MouseEvent<HTMLDivElement>) => {
          if ((e.target as Element).closest('a, button, [role="button"]')) return;
          setIsExpandedMobile((prev) => !prev);
        }}
        className="group relative h-[420px] w-full cursor-pointer overflow-hidden rounded-2xl border border-border bg-card/85 shadow-xl backdrop-blur-md transition-all duration-500 hover:border-primary/60 hover:shadow-2xl hover:shadow-primary/15 sm:h-[500px]"
      >
        {/* Fond avec gradient animé basé sur les tags */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-secondary/20" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10 transition-opacity duration-500" />

        {/* Badges supérieurs (Date + Compteur) */}
        <div className="absolute left-4 right-4 top-3 flex items-center justify-between font-mono text-[10px] sm:left-6 sm:right-6 sm:top-4">
          <div className="flex items-center gap-1.5">
            <span className="rounded-full border border-white/15 bg-black/65 px-2.5 py-0.5 text-white backdrop-blur-md flex items-center gap-1">
              <Calendar className="h-2.5 w-2.5" />
              {formattedDate}
            </span>
            <span className="rounded-full border border-white/10 bg-black/50 px-2 py-0.5 text-[10px] text-zinc-300 backdrop-blur-md">
              0{currentIndex + 1} / 0{total}
            </span>
          </div>
          <span className="rounded-full border border-primary/40 bg-black/70 px-2.5 py-0.5 text-primary backdrop-blur-md text-[10px]">
            {locale === 'fr' ? 'Article' : 'Article'}
          </span>
        </div>

        {/* CONTENU PRINCIPAL */}
        <div className="relative h-full flex flex-col pt-16 sm:pt-20 px-5 sm:px-8 pb-5">
          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {post.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-zinc-200"
              >
                <Tag className="h-2.5 w-2.5" />
                #{tag}
              </span>
            ))}
            {post.tags.length > 4 && (
              <span className="rounded border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-zinc-400">
                +{post.tags.length - 4}
              </span>
            )}
          </div>

          {/* Titre et extrait */}
          <div className="flex-1 flex flex-col justify-between min-h-0">
            <div>
              <h3 className="text-2xl font-bold tracking-tight text-white transition-colors group-hover:text-primary sm:text-3xl line-clamp-2">
                {title}
              </h3>
              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                {excerpt}
              </p>
            </div>

            {/* Panneau d'expansion mobile */}
            <div
              className={`grid transition-all duration-500 ease-out ${
                isExpandedMobile
                  ? 'grid-rows-[1fr] opacity-100 mt-4'
                  : 'grid-rows-[0fr] opacity-0 group-hover:grid-rows-[1fr] group-hover:opacity-100 mt-4'
              }`}
            >
              <div className="overflow-hidden">
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="rounded-xl border border-white/15 bg-zinc-950/90 p-4 backdrop-blur-xl sm:p-5 space-y-3"
                >
                  <p className="text-sm font-medium text-primary sm:text-base">
                    {locale === 'fr' ? 'Lire la suite' : 'Read more'}
                  </p>
                  <p className="line-clamp-4 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                    {post.contentFr.substring(0, 300)}...
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {post.tags.slice(0, 5).map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-zinc-200"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* CTA Link */}
            <div className="mt-6 pt-4 border-t border-white/10">
              <Link
                href={`/blog/${post.slug}`}
                className="inline-flex items-center justify-center gap-1.5 w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-primary/20 hover:bg-primary/30 border border-primary/30 rounded-lg transition-colors"
              >
                <span>{locale === 'fr' ? 'Lire l\'article' : 'Read article'}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Indicateur de swipe sur mobile */}
        <span className="absolute bottom-4 left-1/2 -translate-x-1/2 font-mono text-[10px] text-zinc-400 md:hidden opacity-60">
          {locale === 'fr' ? 'Swipez pour naviguer' : 'Swipe to navigate'}
        </span>
      </article>

      {/* BARRE DE NAVIGATION DU CARROUSEL */}
      {total > 1 && (
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            {posts.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setIsExpandedMobile(false);
                  setCurrentIndex(idx);
                }}
                aria-label={`Article ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentIndex
                    ? 'w-8 bg-primary'
                    : 'w-2 bg-border hover:bg-primary/50'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={goToPrev}
              aria-label={locale === 'fr' ? 'Article précédent' : 'Previous article'}
              className="h-9 w-9 rounded-full bg-card/80 backdrop-blur-md hover:border-primary"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={goToNext}
              aria-label={locale === 'fr' ? 'Article suivant' : 'Next article'}
              className="h-9 w-9 rounded-full bg-card/80 backdrop-blur-md hover:border-primary"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}