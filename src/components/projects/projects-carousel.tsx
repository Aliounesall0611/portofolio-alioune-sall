'use client';

import * as React from 'react';
import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import type { Project } from '@/lib/types';

export function ProjectsCarousel({
  projects,
  locale,
}: {
  projects: Project[];
  locale: 'fr' | 'en';
}) {
  const t = useTranslations('Projects');
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const [isExpandedMobile, setIsExpandedMobile] = React.useState(false);
  const carouselRef = React.useRef<HTMLDivElement>(null);

  const total = projects.length;

  const goToPrev = React.useCallback(() => {
    setIsExpandedMobile(false);
    setCurrentIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
  }, [total]);

  const goToNext = React.useCallback(() => {
    setIsExpandedMobile(false);
    setCurrentIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
  }, [total]);

  // Keyboard navigation for carousel
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToNext();
    } else if (e.key === 'Home') {
      e.preventDefault();
      setCurrentIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setCurrentIndex(total - 1);
    }
  };

  React.useEffect(() => {
    if (isPaused || isExpandedMobile || total <= 1) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;
    const timer = setInterval(goToNext, 5000);
    return () => clearInterval(timer);
  }, [isPaused, isExpandedMobile, total, goToNext]);

  if (total === 0) return null;

  const project = projects[currentIndex];
  const title = locale === 'en' && project.titleEn ? project.titleEn : project.titleFr;
  const subtitle =
    locale === 'en' && project.subtitleEn ? project.subtitleEn : project.subtitleFr;
  const description =
    locale === 'en' && project.descriptionEn
      ? project.descriptionEn
      : project.descriptionFr;

  return (
    <div
      ref={carouselRef}
      className="mx-auto max-w-4xl space-y-5"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-label={t('carouselLabel')}
      aria-roledescription="carousel"
    >
      {/* CARTE UNIQUE PLEINE SCÈNE */}
      <article
        onClick={(e: React.MouseEvent<HTMLDivElement>) => {
          if ((e.target as Element).closest('a, button, [role="button"]')) return;
          setIsExpandedMobile((prev) => !prev);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsExpandedMobile((prev) => !prev);
          }
        }}
        tabIndex={0}
        role="button"
        aria-label={isExpandedMobile ? t('collapseDetails') : t('expandDetails')}
        aria-expanded={isExpandedMobile}
        className="group relative h-[380px] w-full cursor-pointer overflow-hidden rounded-2xl border border-border bg-card/85 shadow-xl backdrop-blur-md transition-all duration-500 hover:border-primary/60 hover:shadow-2xl hover:shadow-primary/15 sm:h-[460px]"
      >
        {/* Visuel d'arrière-plan */}
        {project.imageUrl ? (
          <Image
            src={project.imageUrl}
            alt={title}
            fill
            priority={currentIndex === 0}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            sizes="100vw"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-primary/20 via-zinc-900 to-background p-6 text-center" aria-hidden="true">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary transition-transform duration-500 group-hover:scale-110">
              <Layers className="h-7 w-7" aria-hidden="true" />
            </div>
            <span className="font-mono text-sm tracking-widest text-primary/80">
              {title.toUpperCase()}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              // SYSTEM ARCHITECTURE
            </span>
          </div>
        )}

        {/* Dégradé sombre pour contraster le texte */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/15 transition-opacity duration-500" aria-hidden="true" />

        {/* Badges supérieurs (Année + Compteur + Statut) */}
        <div className="absolute left-4 right-4 top-4 flex items-center justify-between font-mono text-xs sm:left-6 sm:right-6 sm:top-6">
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-white/15 bg-black/65 px-3 py-1 text-white backdrop-blur-md">
              {project.year}
            </span>
            <span className="rounded-full border border-white/10 bg-black/50 px-2.5 py-1 text-[11px] text-zinc-300 backdrop-blur-md" aria-label={t('slideCounter', { current: currentIndex + 1, total })}>
              0{currentIndex + 1} / 0{total}
            </span>
          </div>

          <span className="rounded-full border border-primary/40 bg-black/70 px-3 py-1 text-primary backdrop-blur-md">
            {project.status === 'completed'
              ? t('completed')
              : t('inProgress')}
          </span>
        </div>

        {/* CONTENU INFÉRIEUR : Titre visible + Rideau de détails au survol / tap */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end p-5 sm:p-8">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl font-bold tracking-tight text-white transition-colors group-hover:text-primary sm:text-3xl">
              {title}
            </h2>
            <span className="shrink-0 font-mono text-[11px] text-zinc-400 md:hidden" aria-hidden="true">
              {isExpandedMobile
                ? t('collapseDetails')
                : t('expandDetails')}
            </span>
          </div>

          {/* Panneau coulissant (ouvert au survol sur desktop OU au tap sur mobile) */}
          <div
            className={`grid transition-all duration-500 ease-out ${
              isExpandedMobile
                ? 'grid-rows-[1fr] opacity-100'
                : 'grid-rows-[0fr] opacity-0 group-hover:grid-rows-[1fr] group-hover:opacity-100'
            }`}
            aria-hidden={!isExpandedMobile}
          >
            <div className="overflow-hidden">
              <div
                onClick={(e) => e.stopPropagation()}
                className="mt-4 space-y-4 rounded-xl border border-white/15 bg-zinc-950/90 p-4 backdrop-blur-xl sm:p-5"
              >
                <p className="text-sm font-medium text-primary sm:text-base">{subtitle}</p>
                <p className="line-clamp-3 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                  {description}
                </p>

                <div className="flex flex-wrap gap-1.5" aria-label="Technologies utilisées">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-zinc-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button asChild size="sm" className="gap-1.5">
                    <Link href={`/projets/${project.slug}`}>
                      <span>{t('viewCaseStudy')}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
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
                        <span>{t('liveDemo')}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* BARRE DE NAVIGATION DU CARROUSEL (Indicateurs + Flèches) */}
      {total > 1 && (
        <div className="flex items-center justify-between px-1" role="navigation" aria-label={t('carouselNavigation')}>
          <div className="flex items-center gap-2" role="tablist" aria-label={t('slidesLabel')}>
            {projects.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={idx === currentIndex}
                aria-label={`${t('slideLabel')} ${idx + 1} ${t('ofLabel')} ${total}`}
                onClick={() => {
                  setIsExpandedMobile(false);
                  setCurrentIndex(idx);
                }}
                className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                  idx === currentIndex
                    ? 'w-8 bg-primary'
                    : 'w-2 bg-border hover:bg-primary/50'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={goToPrev}
              aria-label={t('prevSlide')}
              className="h-9 w-9 rounded-full bg-card/80 backdrop-blur-md hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={goToNext}
              aria-label={t('nextSlide')}
              className="h-9 w-9 rounded-full bg-card/80 backdrop-blur-md hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
