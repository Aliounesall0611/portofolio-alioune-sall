'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { loadMoreProjectsAction } from '@/server/admin-actions';
import { useAction } from '@/hooks/use-action';
import { FolderGit2, ArrowUpRight, ChevronDown, ExternalLink, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

interface Project {
  id: string;
  slug: string;
  year: string;
  status: string;
  imageUrl: string | null;
  stack: string[];
  githubUrl: string | null;
  demoUrl: string | null;
  titleFr: string;
  subtitleFr: string;
  descriptionFr: string;
  titleEn: string | null;
  subtitleEn: string | null;
  descriptionEn: string | null;
}

interface ProjectsListClientProps {
  initialProjects: Project[];
  locale: 'fr' | 'en';
}

export default function ProjectsListClient({ initialProjects, locale }: ProjectsListClientProps) {
  const t = useTranslations('Projects');
  const [projects, setProjects] = React.useState<Project[]>(initialProjects);
  const [cursor, setCursor] = React.useState<string | null>(
    initialProjects.length > 0 ? initialProjects[initialProjects.length - 1].id : null
  );
  const [hasMore, setHasMore] = React.useState(initialProjects.length >= 10);

  const { execute, isPending } = useAction({
    action: loadMoreProjectsAction,
    mode: 'toast',
    onSuccess: (result) => {
      if (result?.items) {
        setProjects((prev) => [...prev, ...result.items]);
        setCursor(result.nextCursor);
        setHasMore(result.hasMore);
      }
    },
  });

  const handleLoadMore = async () => {
    if (cursor && hasMore) {
      await execute(cursor);
    }
  };

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card/60 p-10 text-center text-sm text-muted-foreground">
        {t('noProjects')}
      </div>
    );
  }

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">
          {t('allProjects')}
        </h2>
        <span className="rounded-full border border-border bg-card px-3 py-1 font-mono text-xs text-muted-foreground">
          {projects.length} {projects.length > 1 ? t('items') : t('item')}
        </span>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" id="projects-grid">
        {projects.map((project) => {
          const title = locale === 'en' && project.titleEn ? project.titleEn : project.titleFr;
          const subtitle = locale === 'en' && project.subtitleEn ? project.subtitleEn : project.subtitleFr;
          const description = locale === 'en' && project.descriptionEn ? project.descriptionEn : project.descriptionFr;
          return (
            <Link
              key={project.id}
              href={`/projets/${project.slug}`}
              className="group flex flex-col h-full rounded-2xl border border-border bg-card/80 overflow-hidden shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/10"
            >
              {project.imageUrl ? (
                <div className="relative aspect-[4/3] sm:aspect-video overflow-hidden">
                  <Image
                    src={project.imageUrl}
                    alt={title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-white/15 bg-black/65 px-3 py-1 text-white backdrop-blur-md">
                        {project.year}
                      </span>
                      <span className="rounded-full border border-primary/40 bg-black/70 px-3 py-1 text-primary backdrop-blur-md">
                        {project.status === 'completed' ? t('completed') : t('inProgress')}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative aspect-[4/3] sm:aspect-video flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-primary/20 via-zinc-900 to-background p-6 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary">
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

              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg font-bold text-foreground transition-colors group-hover:text-primary mb-1">
                  {title}
                </h3>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{subtitle}</p>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">{description}</p>

                <div className="flex flex-wrap gap-1.5 mb-4" aria-label="Technologies utilisées">
                  {project.stack.slice(0, 5).map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-border bg-background px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                    >
                      {tech}
                    </span>
                  ))}
                  {project.stack.length > 5 && (
                    <span className="rounded border border-border bg-background px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      +{project.stack.length - 5}
                    </span>
                  )}
                </div>

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-3 border-t border-border">
                  <Button asChild size="sm" className="gap-1.5 flex-1 sm:flex-none">
                    <Link href={`/projets/${project.slug}`}>
                      <span>{t('viewCaseStudy')}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </Button>

                  {project.demoUrl && (
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="gap-1.5 border-border bg-transparent text-foreground hover:bg-muted flex-1 sm:flex-none"
                    >
                      <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                        <span>{t('liveDemo')}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </Button>
                  )}

                  {project.githubUrl && (
                    <Button
                      asChild
                      variant="ghost"
                      size="sm"
                      className="gap-1.5 text-muted-foreground hover:text-foreground flex-1 sm:flex-none"
                    >
                      <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="sr-only">{t('viewSource')}</span>
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {hasMore && (
        <div className="mt-10 text-center">
          <form action={handleLoadMore}>
            <Button
              type="submit"
              variant="outline"
              size="lg"
              className="gap-2 min-w-[280px]"
              isLoading={isPending}
              loadingText={t('loading')}
            >
              {t('loadMore')}
              <ChevronDown className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </>
  );
}