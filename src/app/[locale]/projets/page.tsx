import { getLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { PROJECTS } from '@/data/portfolio-data';
import { ArrowUpRight, FolderGit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default async function ProjectsPage() {
  const locale = (await getLocale()) as 'fr' | 'en';

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-12 max-w-2xl space-y-3">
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

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {PROJECTS.map((project) => (
          <article
            key={project.slug}
            className="flex flex-col justify-between rounded-xl border border-border bg-card/70 p-6 transition-all hover:border-primary/50"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
                <span>{project.year}</span>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-primary">
                  {project.status === 'completed'
                    ? locale === 'fr' ? 'Réalisé' : 'Completed'
                    : locale === 'fr' ? 'En cours' : 'In Progress'}
                </span>
              </div>

              <div>
                <h2 className="text-xl font-bold text-foreground">{project[locale].title}</h2>
                <p className="mt-1 text-sm font-medium text-primary">{project[locale].subtitle}</p>
              </div>

              <p className="text-sm leading-relaxed text-muted-foreground">
                {project[locale].description}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-border">
              <Button asChild variant="ghost" className="w-full justify-between px-2 hover:text-primary">
                <Link href={`/projets/${project.slug}`}>
                  <span>{locale === 'fr' ? 'Voir l’étude de cas' : 'View case study'}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
