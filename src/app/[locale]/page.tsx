import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ArrowRight, FileText, Mail, ArrowUpRight, GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SceneWrapper } from '@/components/3d/scene-wrapper';
import { PROJECTS, SKILL_CATEGORIES, EDUCATION_TIMELINE } from '@/data/portfolio-data';

export default function HomePage() {
  const t = useTranslations('Hero');
  const locale = useLocale() as 'fr' | 'en';

  return (
    <div className="relative">
      {/* Toile 3D interactive fixée en arrière-plan */}
      <SceneWrapper />

      {/* 1. SECTION HERO */}
      <section className="relative z-10 flex min-h-[calc(100vh-4rem)] items-center">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-mono text-primary backdrop-blur-md">
              {t('badge')}
            </div>

            <div className="space-y-2">
              <p className="text-lg text-muted-foreground">{t('greeting')}</p>
              <h1 className="text-4xl font-bold tracking-tight sm:text-6xl text-foreground">
                {t('name')}
              </h1>
              <h2 className="text-xl font-medium text-primary sm:text-2xl">
                {t('role')}
              </h2>
            </div>

            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t('description')}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button asChild size="lg" className="gap-2">
                <Link href="/projets">
                  {t('ctaProjects')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>

              <Button asChild variant="outline" size="lg" className="gap-2 bg-card/60 backdrop-blur-md">
                <Link href="/cv">
                  <FileText className="h-4 w-4" />
                  {t('ctaCv')}
                </Link>
              </Button>

              <Button asChild variant="ghost" size="lg" className="gap-2 backdrop-blur-sm">
                <Link href="/contact">
                  <Mail className="h-4 w-4" />
                  {t('ctaContact')}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. APERÇU COMPÉTENCES */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="font-mono text-xs text-primary uppercase tracking-wider">01 // Stack</p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight">
              {locale === 'fr' ? 'Domaines de Compétences' : 'Core Competencies'}
            </h2>
          </div>
          <Button asChild variant="link" className="text-primary">
            <Link href="/competences">
              {locale === 'fr' ? 'Tout voir' : 'View all'} →
            </Link>
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {SKILL_CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              className="rounded-xl border border-border bg-card/75 p-6 backdrop-blur-md"
            >
              <h3 className="mb-3 font-semibold text-foreground">{cat[locale]}</h3>
              <div className="flex flex-wrap gap-2">
                {cat.skills.slice(0, 6).map((skill) => (
                  <span
                    key={skill}
                    className="rounded border border-border bg-background/80 px-2.5 py-1 font-mono text-xs text-muted-foreground"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. PROJETS PHARES */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="font-mono text-xs text-primary uppercase tracking-wider">02 // Architecture</p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight">
              {locale === 'fr' ? 'Projets Sélectionnés' : 'Featured Projects'}
            </h2>
          </div>
          <Button asChild variant="link" className="text-primary">
            <Link href="/projets">
              {locale === 'fr' ? 'Tous les projets' : 'All projects'} →
            </Link>
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {PROJECTS.map((project) => (
            <div
              key={project.slug}
              className="flex flex-col justify-between rounded-xl border border-border bg-card/75 p-6 backdrop-blur-md transition-colors hover:border-primary/50"
            >
              <div className="space-y-3">
                <span className="font-mono text-xs text-primary">{project.year}</span>
                <h3 className="text-xl font-bold">{project[locale].title}</h3>
                <p className="text-sm text-muted-foreground">{project[locale].subtitle}</p>
              </div>
              <Button asChild variant="ghost" size="sm" className="mt-6 w-full justify-between px-0 hover:text-primary">
                <Link href={`/projets/${project.slug}`}>
                  <span>{locale === 'fr' ? 'Étude de cas' : 'Case study'}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* 4. PARCOURS & CONTACT FINAL */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-card/75 p-6 sm:p-8 backdrop-blur-md space-y-5">
            <div className="flex items-center gap-2 text-primary font-mono text-xs">
              <GraduationCap className="h-4 w-4" />
              <span>03 // UADB</span>
            </div>
            <h2 className="text-2xl font-bold">
              {locale === 'fr' ? 'Parcours Universitaire' : 'Academic Path'}
            </h2>
            <div className="space-y-4">
              {EDUCATION_TIMELINE.map((edu) => (
                <div key={edu.id} className="border-l-2 border-primary/50 pl-4">
                  <p className="font-mono text-xs text-primary">{edu.period}</p>
                  <p className="font-semibold text-foreground">{edu[locale].degree}</p>
                  <p className="text-xs text-muted-foreground">{edu.institution}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-primary/30 bg-card/80 p-6 sm:p-8 backdrop-blur-md">
            <div className="space-y-3">
              <p className="font-mono text-xs text-primary">04 // Contact</p>
              <h2 className="text-2xl font-bold">
                {locale === 'fr'
                  ? 'Prêt à collaborer sur votre prochain projet ?'
                  : 'Ready to collaborate on your next project?'}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {locale === 'fr'
                  ? 'Disponible pour un stage d’ingénierie logicielle, un projet Systèmes d’Information ou un échange autour de mes travaux.'
                  : 'Available for a software engineering internship, an Information Systems project, or a discussion about my work.'}
              </p>
            </div>
            <div className="pt-6 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/contact">{t('ctaContact')}</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/cv">{t('ctaCv')}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
