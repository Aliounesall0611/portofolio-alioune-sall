import { getTranslations, getLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { ArrowRight, FileText, Mail, GraduationCap, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SceneWrapper } from '@/components/3d/scene-wrapper';
import { ProjectsCarousel, DBProject } from '@/components/projects/projects-carousel';
import { BlogPostsCarousel, DBBlogPost } from '@/components/blog/blog-posts-carousel';
import {
  SkillsCarousel,
  CertificationsCarousel,
  DBSkillCategory,
  DBCertification,
} from '@/components/skills/skills-certs-carousel';
import { PROJECTS, SKILL_CATEGORIES, EDUCATION_TIMELINE } from '@/data/portfolio-data';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const t = await getTranslations('Hero');
  const locale = (await getLocale()) as 'fr' | 'en';

  // Données de repli locales en cas de coupure réseau vers Neon
  let projects: DBProject[] = PROJECTS.map((p, idx) => ({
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

  let skillCategories: DBSkillCategory[] = SKILL_CATEGORIES.map((c) => ({
    id: c.id,
    slug: c.id,
    titleFr: c.fr,
    titleEn: c.en,
    skills: c.skills.map((name, i) => ({ id: `${c.id}-${i}`, name })),
  }));

  let certifications: DBCertification[] = [];
  let blogPosts: DBBlogPost[] = [];

  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Certification" (
        "id" TEXT NOT NULL,
        "titleFr" TEXT NOT NULL,
        "titleEn" TEXT,
        "issuer" TEXT NOT NULL,
        "year" TEXT NOT NULL,
        "credentialId" TEXT,
        "verifyUrl" TEXT,
        "order" INTEGER NOT NULL DEFAULT 0,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "Certification_pkey" PRIMARY KEY ("id")
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "BlogPost" (
        "id" TEXT NOT NULL,
        "slug" TEXT NOT NULL,
        "published" BOOLEAN NOT NULL DEFAULT true,
        "tags" TEXT[],
        "titleFr" TEXT NOT NULL,
        "excerptFr" TEXT NOT NULL,
        "contentFr" TEXT NOT NULL,
        "titleEn" TEXT,
        "excerptEn" TEXT,
        "contentEn" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "BlogPost_pkey" PRIMARY KEY ("id")
      );
    `);

    const [dbProjects, dbSkills, dbCerts, dbBlogPosts] = await Promise.all([
      prisma.project.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.skillCategory.findMany({
        orderBy: { order: 'asc' },
        include: { skills: { orderBy: { order: 'asc' } } },
      }),
      prisma.certification.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.blogPost.findMany({
        where: { published: true },
        orderBy: { createdAt: 'desc' },
        take: 6,
      }),
    ]);

    if (dbProjects.length > 0) projects = dbProjects;
    if (dbSkills.length > 0) skillCategories = dbSkills;
    certifications = dbCerts;
    blogPosts = dbBlogPosts;
  } catch (error) {
    console.warn('Mode hors-ligne / latence Neon : affichage des données locales.', error);
  }


  return (
    <div className="relative">
      <SceneWrapper />

      {/* 1. SECTION HERO */}
      <section className="relative z-10 flex min-h-[calc(100vh-4rem)] items-center">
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

      {/* 2. CARROUSEL COMPÉTENCES & OUTILS */}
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

      {/* 3. CARROUSEL CERTIFICATIONS (Affiché dès qu'au moins une certification est ajoutée) */}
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

      {/* 4. CARROUSEL PROJETS PHARES */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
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

        <ProjectsCarousel projects={projects} locale={locale} />
      </section>

      {/* 5. CARROUSEL PUBLICATIONS / BLOG */}
      {blogPosts.length > 0 && (
        <section className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="font-mono text-xs text-primary uppercase tracking-wider">
                04 // Publications
              </p>
              <h2 className="mt-1 text-3xl font-bold tracking-tight">
                {locale === 'fr' ? 'Derniers Articles' : 'Latest Articles'}
              </h2>
            </div>
            <Button asChild variant="link" className="text-primary">
              <Link href="/blog">
                <BookOpen className="h-4 w-4 mr-1" />
                {locale === 'fr' ? 'Tout lire' : 'View all'} →
              </Link>
            </Button>
          </div>

          <BlogPostsCarousel posts={blogPosts} locale={locale} />
        </section>
      )}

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
