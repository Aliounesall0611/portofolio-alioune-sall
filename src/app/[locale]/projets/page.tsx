import { getTranslations, getLocale } from 'next-intl/server';
import { getPublishedProjects } from '@/lib/data-access-server';
import { ProjectsCarousel } from '@/components/projects/projects-carousel';
import ProjectsListClient from './projects-list-client';
import { FolderGit2 } from 'lucide-react';

export const revalidate = 60;

export default async function ProjectsPage() {
  const locale = (await getLocale()) as 'fr' | 'en';
  const t = await getTranslations('Projects');
  const projects = await getPublishedProjects();

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-mono text-primary">
          <FolderGit2 className="h-3.5 w-3.5" />
          {t('projectsCaseStudies')}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {t('myProjects')}
        </h1>
        <p className="text-muted-foreground">
          {t('description')}
        </p>
      </div>

      <ProjectsCarousel projects={projects} locale={locale} />

      <section className="mt-16" aria-labelledby="all-projects-heading">
        <h2 id="all-projects-heading" className="sr-only">
          {t('allProjects')}
        </h2>
        <ProjectsListClient initialProjects={projects} locale={locale} />
      </section>
    </div>
  );
}