import { getTranslations, getLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { prisma } from '@/lib/prisma';
import { ArrowLeft, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = (await getLocale()) as 'fr' | 'en';
  const t = await getTranslations('Blog');
  const post = await prisma.blogPost.findUnique({ where: { slug } });

  if (!post) notFound();

  const title = locale === 'en' && post.titleEn ? post.titleEn : post.titleFr;
  const content = locale === 'en' && post.contentEn ? post.contentEn : post.contentFr;

  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <Button
        asChild
        variant="ghost"
        size="sm"
        className="mb-8 gap-2 text-muted-foreground hover:text-primary"
      >
        <Link href="/blog">
          <ArrowLeft className="h-4 w-4" />
          {t('backToBlog')}
        </Link>
      </Button>

      <header className="space-y-4 border-b border-border pb-6">
        <div className="flex items-center gap-2 font-mono text-xs text-primary">
          <Calendar className="h-3.5 w-3.5" />
          <span>
            {new Date(post.createdAt).toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'en-US')}
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-border bg-card px-2.5 py-0.5 font-mono text-xs text-muted-foreground"
            >
              #{tag}
            </span>
          ))}
        </div>
      </header>

      <div className="mt-8 whitespace-pre-line text-base leading-relaxed text-muted-foreground">
        {content}
      </div>
    </article>
  );
}
