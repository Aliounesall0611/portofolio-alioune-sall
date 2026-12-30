import { getLocale } from 'next-intl/server';
import { prisma } from '@/lib/prisma';
import { ProjectsCarousel } from '@/components/projects/projects-carousel';
import { FolderGit2 } from 'lucide-react';

export const revalidate = 60; // ISR - revalidate every 60 seconds

export default async function ProjectsPage() {
  const locale = (await getLocale()) as 'fr' | 'en';
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-mono text-primary">
          <FolderGit2 className="h-3.5 w-3.5" />
          {locale === 'fr' ? 'Réalisations & Études de cas' : 'Projects & Case Studies'}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {locale === 'fr' ? 'Mes Projets' : 'My Projects'}
        </h1>
        <p className="text-muted-foreground">
          {locale === 'fr'
            ? 'Sélection d’applications conçues de la modélisation des données jusqu’au déploiement.'
            : 'Selection of applications designed from data modeling through deployment.'}
        </p>
      </div>

      <ProjectsCarousel projects={projects} locale={locale} />
    </div>
  );
}
