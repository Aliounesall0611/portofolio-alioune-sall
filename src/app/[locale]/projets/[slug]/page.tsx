import { getLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { PROJECTS } from '@/data/portfolio-data';
import { ArrowLeft, CheckCircle2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = (await getLocale()) as 'fr' | 'en';
  const project = PROJECTS.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <Button asChild variant="ghost" size="sm" className="mb-8 gap-2 text-muted-foreground hover:text-primary">
        <Link href="/projets">
          <ArrowLeft className="h-4 w-4" />
          {locale === 'fr' ? 'Retour aux projets' : 'Back to projects'}
        </Link>
      </Button>

      <header className="space-y-4 border-b border-border pb-8">
        <div className="flex items-center gap-3 font-mono text-xs text-primary">
          <span>{project.year}</span>
          <span>•</span>
          <span>
            {project.status === 'completed'
              ? locale === 'fr' ? 'Projet réalisé' : 'Completed project'
              : locale === 'fr' ? 'En cours' : 'In progress'}
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
          {project[locale].title}
        </h1>
        <p className="text-lg text-muted-foreground">{project[locale].subtitle}</p>

        <div className="flex flex-wrap gap-2 pt-2">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-border bg-card px-3 py-1 font-mono text-xs text-foreground"
            >
              {tech}
            </span>
          ))}
        </div>

        {project.githubUrl && (
          <div className="pt-4">
            <Button asChild variant="outline" size="sm" className="gap-2">
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                {locale === 'fr' ? 'Code source sur GitHub' : 'Source code on GitHub'}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
          </div>
        )}
      </header>

      <div className="mt-10 space-y-10">
        <section className="rounded-xl border border-border bg-card/60 p-6">
          <h2 className="mb-3 text-lg font-semibold text-primary">
            {locale === 'fr' ? '1. Problématique' : '1. Problem Statement'}
          </h2>
          <p className="leading-relaxed text-muted-foreground">{project[locale].problem}</p>
        </section>

        <section className="rounded-xl border border-border bg-card/60 p-6">
          <h2 className="mb-4 text-lg font-semibold text-primary">
            {locale === 'fr' ? '2. Objectifs du système' : '2. System Objectives'}
          </h2>
          <ul className="space-y-3">
            {project[locale].objectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-3 text-muted-foreground">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">
            {locale === 'fr' ? '3. Architecture & Réalisation' : '3. Architecture & Implementation'}
          </h2>
          <p className="leading-relaxed text-muted-foreground">{project[locale].description}</p>
        </section>
      </div>
    </article>
  );
}
