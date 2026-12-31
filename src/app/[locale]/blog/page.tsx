import { getTranslations, getLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getPublishedBlogPosts } from '@/lib/data-access-server';
import { BookOpen, ArrowUpRight, Calendar } from 'lucide-react';
import BlogPostsClient from './blog-posts-client';

export const revalidate = 60;

export default async function BlogPage() {
  const locale = (await getLocale()) as 'fr' | 'en';
  const t = await getTranslations('Blog');
  const posts = await getPublishedBlogPosts(10);

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-12 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-mono text-primary">
          <BookOpen className="h-3.5 w-3.5" />
          {t('technicalNotesArticles')}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {t('blogPublications')}
        </h1>
        <p className="text-muted-foreground">
          {t('description')}
        </p>
      </div>

      <BlogPostsClient initialPosts={posts} locale={locale} />
    </div>
  );
}