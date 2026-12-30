'use client';

import dynamic from 'next/dynamic';
import type { Project, BlogPost } from '@/lib/types';

export const ProjectsCarousel = dynamic(() => import('@/components/projects/projects-carousel').then((mod) => mod.ProjectsCarousel), {
  ssr: false,
  loading: () => <div className="h-[380px] w-full animate-pulse bg-muted/50 rounded-2xl" aria-hidden="true" />,
});

export const BlogPostsCarousel = dynamic(() => import('@/components/blog/blog-posts-carousel').then((mod) => mod.BlogPostsCarousel), {
  ssr: false,
  loading: () => <div className="h-[420px] w-full animate-pulse bg-muted/50 rounded-2xl" aria-hidden="true" />,
});

export interface DynamicCarouselsProps {
  blogPosts: BlogPost[];
  locale: 'fr' | 'en';
}

export function DynamicCarousels({ blogPosts, locale }: DynamicCarouselsProps) {
  if (blogPosts.length === 0) return null;

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="font-mono text-xs text-primary uppercase tracking-wider">
            04 // Publications
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight">
            {locale === 'fr' ? 'Derniers Articles' : 'Latest Articles'}
          </h2>
        </div>
      </div>
      <BlogPostsCarousel posts={blogPosts} locale={locale} />
    </section>
  );
}