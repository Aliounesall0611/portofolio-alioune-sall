'use client';

import * as React from 'react';
import { Link } from '@/i18n/navigation';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface DBProject {
  id: string;
  slug: string;
  year: string;
  status: string;
  imageUrl: string | null;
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
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = React.useState(false);

  const scrollByAmount = (direction: 'left' | 'right') => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const cardWidth = container.firstElementChild?.clientWidth || 360;
    const offset = direction === 'right' ? cardWidth + 24 : -(cardWidth + 24);
    container.scrollBy({ left: offset, behavior: 'smooth' });
  };

  React.useEffect(() => {
    if (isPaused || projects.length <= 1) return;

    const interval = setInterval(() => {
      const container = scrollContainerRef.current;
      if (!container) return;

      const isAtEnd =
        container.scrollLeft + container.clientWidth >= container.scrollWidth - 10;

      if (isAtEnd) {
        container.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        scrollByAmount('right');
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [isPaused, projects.length]);

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* Contrôles gauche / droite */}
      <div className="mb-4 flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => scrollByAmount('left')}
          aria-label="Précédent"
          className="h-9 w-9 rounded-full bg-card/80 backdrop-blur-md hover:border-primary"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => scrollByAmount('right')}
          aria-label="Suivant"
          className="h-9 w-9 rounded-full bg-card/80 backdrop-blur-md hover:border-primary"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Piste du carrousel mobile & desktop */}
      <div
        ref={scrollContainerRef}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {projects.map((project) => {
          const title = locale === 'en' && project.titleEn ? project.titleEn : project.titleFr;
          const subtitle =
            locale === 'en' && project.subtitleEn ? project.subtitleEn : project.subtitleFr;
          const description =
            locale === 'en' && project.descriptionEn
              ? project.descriptionEn
              : project.descriptionFr;

          return (
            <article
              key={project.id}
              className="group flex w-[calc(100vw-2.5rem)] max-w-[370px] shrink-0 snap-start flex-col justify-between rounded-xl border border-border bg-card/80 p-5 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/10"
            >
              <div>
                {/* Aperçu visuel du projet */}
                <div className="relative mb-4 h-44 w-full overflow-hidden rounded-lg border border-border bg-gradient-to-br from-primary/20 via-background to-card">
                  {project.imageUrl ? (
                    <img
                      src={project.imageUrl}
                      alt={title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1 font-mono text-xs text-primary/70">
                      <span>{title.toUpperCase()}</span>
                      <span className="text-[10px] text-muted-foreground">// ARCHITECTURE</span>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-primary">{project.year}</span>
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] text-primary">
                      {project.status === 'completed'
                        ? locale === 'fr'
                          ? 'Réalisé'
                          : 'Completed'
                        : locale === 'fr'
                          ? 'En cours'
                          : 'In progress'}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-foreground transition-colors group-hover:text-primary">
                    {title}
                  </h3>
                  <p className="text-sm font-medium text-primary/90">{subtitle}</p>
                  <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-border bg-background/80 px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-border pt-4">
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="w-full justify-between px-1 hover:text-primary"
                >
                  <Link href={`/projets/${project.slug}`}>
                    <span>{locale === 'fr' ? 'Voir l’étude de cas' : 'View case study'}</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
