'use client';

import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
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
  projects: Project[];
  blogPosts: BlogPost[];
  locale: 'fr' | 'en';
}

export function DynamicCarousels({ projects, blogPosts, locale }: DynamicCarouselsProps) {
  const t = useTranslations('Home');

  return (
    <>
      {projects.length > 0 && (
        <section className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8" aria-labelledby="all-projects-heading">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="font-mono text-xs text-primary uppercase tracking-wider">
                03 // Architecture
              </p>
              <h2 id="all-projects-heading" className="mt-1 text-3xl font-bold tracking-tight">
                {t('projectsSection.allProjects')}
              </h2>
            </div>
          </div>
          <ProjectsCarousel projects={projects} locale={locale} />
        </section>
      )}

      {blogPosts.length > 0 && (
        <section className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8" aria-labelledby="blog-posts-heading">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="font-mono text-xs text-primary uppercase tracking-wider">
                04 // Publications
              </p>
              <h2 id="blog-posts-heading" className="mt-1 text-3xl font-bold tracking-tight">
                {t('blog.blogPublications')}
              </h2>
            </div>
          </div>
          <BlogPostsCarousel posts={blogPosts} locale={locale} />
        </section>
      )}
    </>
  );
}