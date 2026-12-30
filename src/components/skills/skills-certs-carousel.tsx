'use client';

import * as React from 'react';
import { Award, ChevronLeft, ChevronRight, ExternalLink, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';

export interface DBSkillCategory {
  id: string;
  slug: string;
  titleFr: string;
  titleEn: string;
  skills: Array<{ id: string; name: string }>;
}

export interface DBCertification {
  id: string;
  titleFr: string;
  titleEn: string | null;
  issuer: string;
  year: string;
  verifyUrl: string | null;
}

function ScrollIndicators({
  count,
  currentIndex,
  onIndexClick,
  t,
}: {
  count: number;
  currentIndex: number;
  onIndexClick: (index: number) => void;
  t: ReturnType<typeof useTranslations>;
}) {
  if (count <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-1.5 mt-4" role="tablist" aria-label={t('slidesLabel')}>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === currentIndex}
          aria-label={`${t('slideLabel')} ${i + 1} ${t('ofLabel')} ${count}`}
          onClick={() => onIndexClick(i)}
          className={`h-2 w-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
            i === currentIndex
              ? 'w-6 bg-primary'
              : 'bg-border hover:bg-primary/50'
          }`}
        />
      ))}
    </div>
  );
}

export function SkillsCarousel({
  categories,
  locale,
}: {
  categories: DBSkillCategory[];
  locale: 'fr' | 'en';
}) {
  const t = useTranslations('Skills');
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [paused, setPaused] = React.useState(false);
  const [currentIndex, setCurrentIndex] = React.useState(0);

  const slide = (dir: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    const step = (el.firstElementChild?.clientWidth || 340) + 24;
    el.scrollBy({ left: dir === 'right' ? step : -step, behavior: 'smooth' });
  };

  const goToIndex = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const step = (el.firstElementChild?.clientWidth || 340) + 24;
    el.scrollTo({ left: step * index, behavior: 'smooth' });
    setCurrentIndex(index);
  };

  // Keyboard navigation for scroll track
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      slide('left');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      slide('right');
    }
  };

  React.useEffect(() => {
    if (paused || categories.length <= 1) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;
    const timer = setInterval(() => {
      const el = trackRef.current;
      if (!el) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
        setCurrentIndex(0);
      } else {
        slide('right');
        setCurrentIndex((prev) => (prev + 1) % categories.length);
      }
    }, 3800);
    return () => clearInterval(timer);
  }, [paused, categories.length]);

  // Update currentIndex on manual scroll
  React.useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const handleScroll = () => {
      const step = (el.firstElementChild?.clientWidth || 340) + 24;
      const index = Math.round(el.scrollLeft / step);
      setCurrentIndex(Math.min(index, categories.length - 1));
    };
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, [categories.length]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-label={t('carouselLabel')}
      aria-roledescription="carousel"
    >
      <div className="mb-4 flex justify-end gap-2" role="navigation" aria-label={t('carouselNavigation')}>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => slide('left')}
          aria-label={t('prevSlide')}
          className="h-9 w-9 rounded-full bg-card/80 backdrop-blur-md hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => slide('right')}
          aria-label={t('nextSlide')}
          className="h-9 w-9 rounded-full bg-card/80 backdrop-blur-md hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="list"
        aria-label={t('categoriesLabel')}
      >
        {categories.map((cat) => (
          <div
            key={cat.id}
            role="listitem"
            className="group flex w-[calc(100vw-2.5rem)] max-w-[380px] shrink-0 snap-start flex-col justify-between rounded-xl border border-border bg-card/80 p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/10"
          >
            <div>
              <div className="mb-4 flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary" aria-hidden="true">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">
                  {locale === 'en' ? cat.titleEn : cat.titleFr}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2" aria-label={t('skillsLabel')}>
                {cat.skills.map((skill) => (
                  <span
                    key={skill.id}
                    className="rounded-md border border-border bg-background/80 px-2.5 py-1 font-mono text-xs text-foreground transition-colors group-hover:border-primary/30"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </div>

            <p className="mt-6 border-t border-border pt-3 font-mono text-[11px] text-muted-foreground">
              {cat.skills.length} {t('toolsCount')}
            </p>
          </div>
        ))}
      </div>

      <ScrollIndicators count={categories.length} currentIndex={currentIndex} onIndexClick={goToIndex} t={t} />
    </div>
  );
}

export function CertificationsCarousel({
  certifications,
  locale,
}: {
  certifications: DBCertification[];
  locale: 'fr' | 'en';
}) {
  const t = useTranslations('Certifications');
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [paused, setPaused] = React.useState(false);
  const [currentIndex, setCurrentIndex] = React.useState(0);

  const slide = (dir: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    const step = (el.firstElementChild?.clientWidth || 320) + 24;
    el.scrollBy({ left: dir === 'right' ? step : -step, behavior: 'smooth' });
  };

  const goToIndex = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const step = (el.firstElementChild?.clientWidth || 320) + 24;
    el.scrollTo({ left: step * index, behavior: 'smooth' });
    setCurrentIndex(index);
  };

  // Keyboard navigation for scroll track
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      slide('left');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      slide('right');
    }
  };

  React.useEffect(() => {
    if (paused || certifications.length <= 1) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;
    const timer = setInterval(() => {
      const el = trackRef.current;
      if (!el) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
        setCurrentIndex(0);
      } else {
        slide('right');
        setCurrentIndex((prev) => (prev + 1) % certifications.length);
      }
    }, 4500);
    return () => clearInterval(timer);
  }, [paused, certifications.length]);

  // Update currentIndex on manual scroll
  React.useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const handleScroll = () => {
      const step = (el.firstElementChild?.clientWidth || 320) + 24;
      const index = Math.round(el.scrollLeft / step);
      setCurrentIndex(Math.min(index, certifications.length - 1));
    };
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, [certifications.length]);

  if (certifications.length === 0) return null;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-label={t('carouselLabel')}
      aria-roledescription="carousel"
    >
      <div className="mb-4 flex justify-end gap-2" role="navigation" aria-label={t('carouselNavigation')}>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => slide('left')}
          aria-label={t('prevSlide')}
          className="h-9 w-9 rounded-full bg-card/80 backdrop-blur-md hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => slide('right')}
          aria-label={t('nextSlide')}
          className="h-9 w-9 rounded-full bg-card/80 backdrop-blur-md hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="list"
        aria-label={t('certificationsLabel')}
      >
        {certifications.map((cert) => {
          const title = locale === 'en' && cert.titleEn ? cert.titleEn : cert.titleFr;
          return (
            <div
              key={cert.id}
              role="listitem"
              className="group flex w-[calc(100vw-2.5rem)] max-w-[350px] shrink-0 snap-start flex-col justify-between rounded-xl border border-border bg-card/80 p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/10"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary" aria-hidden="true">
                    <Award className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 font-mono text-xs text-primary">
                    {cert.year}
                  </span>
                </div>

                <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                  {title}
                </h3>
                <p className="text-xs font-medium text-muted-foreground">{cert.issuer}</p>
              </div>

              {cert.verifyUrl && (
                <div className="mt-5 border-t border-border pt-3">
                  <a
                    href={cert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded"
                  >
                    {t('verifyCredential')}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ScrollIndicators count={certifications.length} currentIndex={currentIndex} onIndexClick={goToIndex} t={t} />
    </div>
  );
}