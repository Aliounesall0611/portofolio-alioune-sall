import { getLocale } from 'next-intl/server';
import { BookOpen, Clock } from 'lucide-react';

export default async function BlogPage() {
  const locale = (await getLocale()) as 'fr' | 'en';

  const previewArticles = [
    {
      slug: 'architecture-nextjs-app-router',
      date: '2026-12',
      readTime: '6 min',
      fr: {
        title: 'Conception d’une architecture Full-Stack avec Next.js App Router et Prisma',
        excerpt: 'Retour d’expérience sur la séparation Server/Client Components, le typage de bout en bout et l’optimisation des performances.',
      },
      en: {
        title: 'Designing a Full-Stack Architecture with Next.js App Router and Prisma',
        excerpt: 'Insights on Server/Client Component boundaries, end-to-end type safety, and performance optimization.',
      },
    },
    {
      slug: 'administration-oracle-tablespaces',
      date: '2026-11',
      readTime: '4 min',
      fr: {
        title: 'Administration Oracle Database : gestion des tablespaces et privilèges utilisateurs',
        excerpt: 'Bonnes pratiques pour structurer le stockage logique, éviter les erreurs ORA-00959 et sécuriser les accès.',
      },
      en: {
        title: 'Oracle Database Administration: Managing Tablespaces and User Privileges',
        excerpt: 'Best practices for structuring logical storage, preventing ORA-00959 errors, and securing access.',
      },
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-12 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-mono text-primary">
          <BookOpen className="h-3.5 w-3.5" />
          {locale === 'fr' ? 'Notes Techniques & Veille' : 'Technical Notes & Insights'}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {locale === 'fr' ? 'Blog Technique' : 'Technical Blog'}
        </h1>
        <p className="text-muted-foreground">
          {locale === 'fr'
            ? 'Articles sur l’ingénierie logicielle, les bases de données et l’administration système.'
            : 'Articles on software engineering, databases, and system administration.'}
        </p>
      </div>

      <div className="space-y-6">
        {previewArticles.map((article) => (
          <article
            key={article.slug}
            className="rounded-xl border border-border bg-card/70 p-6 transition-colors hover:border-primary/50"
          >
            <div className="mb-2 flex items-center gap-3 font-mono text-xs text-muted-foreground">
              <span>{article.date}</span>
              <span>•</span>
              <span className="flex items-center gap-1 text-primary">
                <Clock className="h-3.5 w-3.5" />
                {article.readTime}
              </span>
            </div>
            <h2 className="text-xl font-bold text-foreground">{article[locale].title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {article[locale].excerpt}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
