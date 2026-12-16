'use client';

import * as React from 'react';
import { Link } from '@/i18n/navigation';
import { ArrowUpRight, ExternalLink, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface DBProject {
  id: string;
  slug: string;
  year: string;
  status: string;
  imageUrl: string | null;
  githubUrl?: string | null;
  demoUrl?: string | null;
  stack: string[];
  titleFr: string;
  subtitleFr: string;
  descriptionFr: string;
  titleEn: string | null;
  subtitleEn: string | null;
  descriptionEn: string | null;
}

export function ProjectsCarousel({
  projects,
  locale,
}: {
  projects: DBProject[];
  locale: 'fr' | 'en';
}) {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((project, index) => {
        const title = locale === 'en' && project.titleEn ? project.titleEn : project.titleFr;
        const subtitle =
          locale === 'en' && project.subtitleEn ? project.subtitleEn : project.subtitleFr;
        const description =
          locale === 'en' && project.descriptionEn
            ? project.descriptionEn
            : project.descriptionFr;

        // Sur grand écran, le premier projet (le plus récent) peut s'étendre sur 2 colonnes façon Bento
        const isHeroCard = index === 0 && projects.length > 2;

        return (
          <article
            key={project.id}
            className={`group relative overflow-hidden rounded-2xl border border-border bg-card/85 shadow-sm backdrop-blur-md transition-all duration-500 hover:border-primary/60 hover:shadow-2xl hover:shadow-primary/15 ${
              isHeroCard ? 'md:col-span-2' : ''
            }`}
          >
            {/* ZONE VISUELLE (Haute sur Desktop pour l'effet rideau, panoramique sur Mobile) */}
            <div className="relative h-60 w-full overflow-hidden bg-gradient-to-br from-primary/20 via-zinc-900 to-background md:h-[420px]">
              {project.imageUrl ? (
                <img
                  src={project.imageUrl}
                  alt={title}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out md:group-hover:scale-110"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary transition-transform duration-500 md:group-hover:scale-110">
                    <Layers className="h-6 w-6" />
                  </div>
                  <span className="font-mono text-xs tracking-widest text-primary/80">
                    {title.toUpperCase()}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    // SYSTEM ARCHITECTURE
                  </span>
                </div>
              )}

              {/* Dégradé sombre permanent en bas sur Desktop pour la lisibilité du titre au repos */}
              <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-black/95 via-black/45 to-transparent transition-opacity duration-500 md:block md:group-hover:opacity-90" />

              {/* Badge Année & Statut en haut */}
              <div className="absolute left-4 right-4 top-4 flex items-center justify-between font-mono text-xs">
                <span className="rounded-full border border-white/15 bg-black/60 px-3 py-1 text-white backdrop-blur-md">
                  {project.year}
                </span>
                <span className="rounded-full border border-primary/40 bg-black/70 px-3 py-1 text-primary backdrop-blur-md">
                  {project.status === 'completed'
                    ? locale === 'fr'
                      ? 'Réalisé'
                      : 'Completed'
                    : locale === 'fr'
                      ? 'En cours'
                      : 'In progress'}
                </span>
              </div>

              {/* ================================================================= */}
              {/* VERSION DESKTOP (md:+) : Titre visible + Rideau de détails au survol */}
              {/* ================================================================= */}
              <div className="absolute inset-x-0 bottom-0 hidden flex-col justify-end p-6 md:flex">
                {/* Titre toujours visible */}
                <div className="transform transition-transform duration-500 ease-out group-hover:-translate-y-2">
                  <h3 className="text-2xl font-bold tracking-tight text-white group-hover:text-primary transition-colors">
                    {title}
                  </h3>
                </div>

                {/* Panneau de détails révélé au survol (grid-rows-[0fr] -> grid-rows-[1fr]) */}
                <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-500 ease-out group-hover:grid-rows-[1fr] group-hover:opacity-100">
                  <div className="overflow-hidden">
                    <div className="mt-3 space-y-4 rounded-xl border border-white/10 bg-zinc-950/85 p-4 backdrop-blur-xl">
                      <p className="text-sm font-medium text-primary">{subtitle}</p>
                      <p className="line-clamp-3 text-xs leading-relaxed text-zinc-300">
                        {description}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {project.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-zinc-200"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <Button asChild size="sm" className="flex-1 gap-1.5">
                          <Link href={`/projets/${project.slug}`}>
                            <span>{locale === 'fr' ? 'Étude de cas' : 'Case study'}</span>
                            <ArrowUpRight className="h-4 w-4" />
                          </Link>
                        </Button>

                        {project.demoUrl && (
                          <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="gap-1.5 border-white/20 bg-white/5 text-white hover:bg-white/15"
                          >
                            <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                              <span>Démo</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ================================================================= */}
            {/* VERSION MOBILE (< md) : Section complète avec tous les détails    */}
            {/* ================================================================= */}
            <div className="flex flex-col space-y-4 p-5 md:hidden">
              <div className="space-y-1.5">
                <h3 className="text-xl font-bold text-foreground">{title}</h3>
                <p className="text-sm font-medium text-primary">{subtitle}</p>
              </div>

              <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>

              <div className="flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded border border-border bg-background/80 px-2.5 py-1 font-mono text-[11px] text-muted-foreground"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 border-t border-border pt-4">
                <Button asChild size="sm" className="flex-1 justify-between">
                  <Link href={`/projets/${project.slug}`}>
                    <span>{locale === 'fr' ? 'Voir l’étude de cas' : 'View case study'}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </Button>

                {project.demoUrl && (
                  <Button asChild variant="outline" size="sm" className="gap-1.5">
                    <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                      <span>Démo</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
