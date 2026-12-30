'use client';

import dynamic from 'next/dynamic';
import { DBProject } from '@/components/projects/projects-carousel';
import { DBBlogPost } from '@/components/blog/blog-posts-carousel';

export const ProjectsCarousel = dynamic(() => import('@/components/projects/projects-carousel').then((mod) => mod.ProjectsCarousel), {
  ssr: false,
  loading: () => <div className="h-[380px] w-full animate-pulse bg-muted/50 rounded-2xl" aria-hidden="true" />,
});

export const BlogPostsCarousel = dynamic(() => import('@/components/blog/blog-posts-carousel').then((mod) => mod.BlogPostsCarousel), {
  ssr: false,
  loading: () => <div className="h-[420px] w-full animate-pulse bg-muted/50 rounded-2xl" aria-hidden="true" />,
});

export interface DynamicCarouselsProps {
  projects: DBProject[];
  blogPosts: DBBlogPost[];
  locale: 'fr' | 'en';
}

export function DynamicCarousels({ projects, blogPosts, locale }: DynamicCarouselsProps) {
  return (
    <>
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="font-mono text-xs text-primary uppercase tracking-wider">
              03 // Architecture
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight">
              {locale === 'fr' ? 'Projets Sélectionnés' : 'Featured Projects'}
            </h2>
          </div>
        </div>
        <ProjectsCarousel projects={projects} locale={locale} />
      </section>

      {blogPosts.length > 0 && (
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
      )}
    </>
  );
}