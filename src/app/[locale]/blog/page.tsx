import { getLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { prisma } from '@/lib/prisma';
import { BookOpen, ArrowUpRight, Calendar } from 'lucide-react';

export const revalidate = 60; // ISR - revalidate every 60 seconds

export default async function BlogPage() {
  const locale = (await getLocale()) as 'fr' | 'en';
  let posts: Awaited<ReturnType<typeof prisma.blogPost.findMany>> = [];

  try {
    posts = await prisma.blogPost.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
    });
  } catch (e) {
    console.warn('Lecture blog:', e);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-12 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-mono text-primary">
          <BookOpen className="h-3.5 w-3.5" />
          {locale === 'fr' ? 'Notes techniques & Veille' : 'Technical Notes & Articles'}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {locale === 'fr' ? 'Blog & Publications' : 'Blog & Publications'}
        </h1>
        <p className="text-muted-foreground">
          {locale === 'fr'
            ? 'Retours d’expérience sur l’ingénierie logicielle, les systèmes d’information et le cloud.'
            : 'Insights on software engineering, information systems, and cloud architecture.'}
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card/60 p-10 text-center text-sm text-muted-foreground">
          {locale === 'fr'
            ? 'Les premiers articles techniques sont en cours de rédaction.'
            : 'First technical articles are currently being drafted.'}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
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
                    {locale === 'fr' ? 'Lire' : 'Read'}
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
