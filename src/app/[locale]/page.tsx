import { getTranslations, getLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { ArrowRight, FileText, Mail, GraduationCap, BookOpen, Server, Users, CheckCircle2, ArrowUpRight, ExternalLink, Layers, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SceneWrapper } from '@/components/3d/scene-wrapper';
import { SkillsCarousel, CertificationsCarousel, DBSkillCategory, DBCertification } from '@/components/skills/skills-certs-carousel';
import { PROJECTS, SKILL_CATEGORIES, EDUCATION_TIMELINE } from '@/data/portfolio-data';
import { DynamicCarousels } from '@/components/home/dynamic-carousels';
import { StickyHeader } from '@/components/layout/sticky-header';
import {
  getPublishedProjects,
  getSkillCategories,
  getCertifications,
  getPublishedBlogPosts,
} from '@/lib/data-access';
import type { Project, BlogPost, SkillCategory, Certification } from '@/lib/types';

export default async function HomePage() {
  const t = await getTranslations('Hero');
  const locale = (await getLocale()) as 'fr' | 'en';

  // Données de repli locales en cas de coupure réseau vers Neon
  let projects: Project[] = PROJECTS.map((p, idx) => ({
    id: `local-${idx}`,
    slug: p.slug,
    year: p.year,
    status: p.status,
    imageUrl: null,
    stack: p.stack,
    titleFr: p.fr.title,
    subtitleFr: p.fr.subtitle,
    descriptionFr: p.fr.description,
    titleEn: p.en.title,
    subtitleEn: p.en.subtitle,
    descriptionEn: p.en.description,
  }));

  let skillCategories: SkillCategory[] = SKILL_CATEGORIES.map((c) => ({
    id: c.id,
    slug: c.id,
    titleFr: c.fr,
    titleEn: c.en,
    skills: c.skills.map((name, i) => ({ id: `${c.id}-${i}`, name })),
  }));

  let certifications: Certification[] = [];
  let blogPosts: BlogPost[] = [];

  try {
    // Use cached data access functions
    const [dbProjects, dbSkills, dbCerts, dbBlogPosts] = await Promise.all([
      getPublishedProjects(),
      getSkillCategories(),
      getCertifications(),
      getPublishedBlogPosts(6),
    ]);

    if (dbProjects.length > 0) projects = dbProjects as Project[];
    if (dbSkills.length > 0) skillCategories = dbSkills as SkillCategory[];
    if (dbCerts.length > 0) certifications = dbCerts as Certification[];
    if (dbBlogPosts.length > 0) blogPosts = dbBlogPosts as BlogPost[];
  } catch (error) {
    console.warn('Mode hors-ligne / latence Neon : affichage des données locales.', error);
  }

  // KPIs pour la section hero
  const kpis = [
    { icon: Server, value: '3', label: locale === 'fr' ? 'Apps en production' : 'Apps in production' },
    { icon: Users, value: '15k+', label: locale === 'fr' ? 'Utilisateurs servis' : 'Users served' },
    { icon: CheckCircle2, value: '99.9%', label: locale === 'fr' ? 'Disponibilité' : 'Uptime' },
    { icon: BookOpen, value: '3', label: locale === 'fr' ? 'Projets open-source' : 'Open-source projects' },
  ];

  // Social proof
  const socialProof = [
    { icon: Star, value: '42', label: locale === 'fr' ? 'Étoiles GitHub' : 'GitHub stars' },
    { icon: Users, value: '8', label: locale === 'fr' ? 'Contributeurs' : 'Contributors' },
    { icon: Server, value: '5', label: locale === 'fr' ? 'Déploiements prod' : 'Prod deployments' },
  ];

  return (
    <div className="relative">
      {/* Sticky Header avec CTA principaux */}
      <StickyHeader locale={locale} />

      {/* 3D Scene en arrière-plan (différé) */}
      <SceneWrapper />

      {/* 1. SECTION HERO avec KPIs */}
      <section id="hero-section" className="relative z-10 flex min-h-[calc(100vh-4rem)] items-center">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-6 rounded-2xl bg-background/65 p-5 backdrop-blur-md sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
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

            {/* KPIs / Résultats */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
              {kpis.map((kpi, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-card/50 border border-border/50 hover:border-primary/50 transition-colors">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <kpi.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{kpi.value}</p>
                    <p className="text-xs text-muted-foreground">{kpi.label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Social Proof */}
            <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-border/50 text-sm text-muted-foreground">
              {socialProof.map((item, idx) => (
                <span key={idx} className="flex items-center gap-1.5">
                  <item.icon className="h-4 w-4 text-primary/70" />
                  <span className="font-mono text-primary">{item.value}</span>
                  <span>{item.label}</span>
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button asChild size="lg" className="gap-2">
                <Link href="/projets">
                  {t('ctaProjects')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="lg"
                className="gap-2 bg-card/60 backdrop-blur-md"
              >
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

      {/* Social Proof Bar - Full width */}
      <section className="relative z-10 border-y border-border/50 bg-background/50 py-4">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-muted-foreground">
            {socialProof.map((item, idx) => (
              <span key={idx} className="flex items-center gap-1.5">
                <item.icon className="h-4 w-4 text-primary/70" />
                <span className="font-mono text-primary">{item.value}</span>
                <span>{item.label}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 2. PROJETS - Grille 3 cartes au-dessus de la fold */}
      {projects.length > 0 && (
        <section className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="font-mono text-xs text-primary uppercase tracking-wider">
                03 // Architecture
              </p>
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

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 3).map((project) => {
              const title = locale === 'en' && project.titleEn ? project.titleEn : project.titleFr;
              const subtitle = locale === 'en' && project.subtitleEn ? project.subtitleEn : project.subtitleFr;

              return (
                <Link
                  key={project.id}
                  href={`/projets/${project.slug}`}
                  className="group flex flex-col h-full rounded-2xl border border-border bg-card/80 p-6 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/10"
                >
                  <div className="mb-4 flex items-center gap-2">
                    <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-mono text-primary">
                      {project.year}
                    </span>
                    <span className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 text-xs font-mono text-primary">
                      {project.status === 'completed'
                        ? locale === 'fr'
                          ? 'Réalisé'
                          : 'Completed'
                        : locale === 'fr'
                          ? 'En cours'
                          : 'In progress'}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-foreground transition-colors group-hover:text-primary mb-2">
                    {title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground mb-4 line-clamp-2">
                    {subtitle}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {project.stack.slice(0, 5).map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-border bg-background px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                    {project.stack.length > 5 && (
                      <span className="rounded border border-border bg-background px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                        +{project.stack.length - 5}
                      </span>
                    )}
                  </div>

                  <div className="mt-auto pt-4 border-t border-border flex items-center justify-between">
                    <Button asChild size="sm" className="gap-1.5">
                      <Link href={"/projets/" + project.slug}>
                        <span>{locale === 'fr' ? "Voir l'étude de cas" : 'View case study'}</span>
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
                          <span>{locale === 'fr' ? 'Démo en direct' : 'Live demo'}</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </Button>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. CARROUSEL COMPÉTENCES & OUTILS */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="font-mono text-xs text-primary uppercase tracking-wider">
              01 // Stack & Outils
            </p>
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

        <SkillsCarousel categories={skillCategories} locale={locale} />
      </section>

      {/* 4. CARROUSEL CERTIFICATIONS (Affiché dès qu'au moins une certification est ajoutée) */}
      {certifications.length > 0 && (
        <section className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-6">
            <p className="font-mono text-xs text-primary uppercase tracking-wider">
              02 // Accréditations
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight">
              {locale === 'fr' ? 'Certifications & Formations' : 'Certifications & Credentials'}
            </h2>
          </div>

          <CertificationsCarousel certifications={certifications} locale={locale} />
        </section>
      )}

      {/* 5. CARROUSEL PROJETS COMPLET (après la grille) */}
      <DynamicCarousels projects={projects} blogPosts={blogPosts} locale={locale} />

      {/* 6. PARCOURS & CONTACT FINAL */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-card/75 p-6 sm:p-8 backdrop-blur-md space-y-5">
            <div className="flex items-center gap-2 text-primary font-mono text-xs">
              <GraduationCap className="h-4 w-4" />
              <span>05 // UADB</span>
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
              <p className="font-mono text-xs text-primary">06 // Contact</p>
              <h2 className="text-2xl font-bold">
                {locale === 'fr'
                  ? 'Prêt à collaborer sur votre prochain projet ?'
                  : 'Ready to collaborate on your next project?'}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {locale === 'fr'
                  ? 'Disponible pour un stage d\'ingénierie logicielle, un projet Systèmes d\'Information ou un échange autour de mes travaux.'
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