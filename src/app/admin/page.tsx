import { redirect } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import {
  logoutAdminAction,
  createProjectAction,
  createSkillAction,
  deleteSkillAction,
  createCertificationAction,
  deleteCertificationAction,
} from '@/server/admin-actions';
import { NotificationBell } from '@/components/admin/notification-bell';
import { DeleteProjectButton } from '@/components/admin/delete-project-button';
import {
  LogOut,
  FolderGit2,
  Mail,
  Layers,
  History,
  Plus,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  LayoutDashboard,
  Database,
  Sparkles,
  FileText,
  Award,
  X,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  let projects: Awaited<ReturnType<typeof prisma.project.findMany>> = [];
  let skillCategories: Array<{
    id: string;
    titleFr: string;
    skills: Array<{ id: string; name: string }>;
  }> = [];
  let certifications: Awaited<ReturnType<typeof prisma.certification.findMany>> = [];
  let messages: Awaited<ReturnType<typeof prisma.contactMessage.findMany>> = [];
  let auditLogs: Awaited<ReturnType<typeof prisma.auditLog.findMany>> = [];
  let dbErrorMessage: string | null = null;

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

    [projects, skillCategories, certifications, messages, auditLogs] = await Promise.all([
      prisma.project.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.skillCategory.findMany({
        orderBy: { order: 'asc' },
        include: { skills: { orderBy: { order: 'asc' } } },
      }),
      prisma.certification.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 12 }),
      prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 8 }),
    ]);
  } catch (err) {
    dbErrorMessage = err instanceof Error ? err.message : String(err);
    console.error('Erreur chargement dashboard admin:', dbErrorMessage);
  }

  const totalSkills = skillCategories.reduce((acc, cat) => acc + cat.skills.length, 0);
  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* SIDEBAR LATÉRALE */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-border/80 bg-card/50 p-6 backdrop-blur-xl lg:flex">
        <div className="space-y-8">
          <div className="space-y-1">
            <p className="font-mono text-sm font-bold tracking-tight">
              <span className="text-muted-foreground">&lt;</span>
              <span className="text-foreground">Alioune</span>{' '}
              <span className="text-primary">lastName</span>
              <span className="text-muted-foreground">=</span>
              <span className="text-emerald-400">&quot;SALL&quot;</span>
              <span className="text-muted-foreground">/&gt;</span>
            </p>
            <p className="font-mono text-[11px] text-primary">Studio CMS • Master 1 SI</p>
          </div>

          <nav className="space-y-1.5">
            <a
              href="#overview"
              className="flex items-center gap-3 rounded-lg bg-primary/10 px-3.5 py-2.5 text-sm font-medium text-primary transition-all"
            >
              <LayoutDashboard className="h-4 w-4" />
              Vue d’ensemble
            </a>
            <a
              href="#projects"
              className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-card hover:text-foreground"
            >
              <FolderGit2 className="h-4 w-4 text-primary/80" />
              Projets & Carrousel
            </a>
            <a
              href="#skills-certs"
              className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-card hover:text-foreground"
            >
              <Award className="h-4 w-4 text-primary/80" />
              Compétences & Certifs
            </a>
            <a
              href="#messages"
              className="flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-card hover:text-foreground"
            >
              <span className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-primary/80" />
                Messagerie
              </span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] font-bold text-primary-foreground">
                  {unreadCount}
                </span>
              )}
            </a>
            <a
              href="#audit"
              className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-card hover:text-foreground"
            >
              <History className="h-4 w-4 text-primary/80" />
              Journal d’audit
            </a>
            <Link
              href="/fr/cv"
              target="_blank"
              className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-card hover:text-foreground"
            >
              <FileText className="h-4 w-4 text-primary/80" />
              Studio CV A4
            </Link>
          </nav>
        </div>

        <div className="rounded-xl border border-border bg-background/70 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
            </span>
            PostgreSQL Neon Actif
          </div>
          <p className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
            <Database className="h-3 w-3 text-primary" />
            HTTPS Serverless Sync
          </p>
        </div>
      </aside>

      {/* CONTENU PRINCIPAL */}
      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-border/80 bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <div>
              <h1 className="text-base font-bold sm:text-lg">
                Bienvenue, <span className="text-primary">{session.name}</span>
              </h1>
              <p className="hidden font-mono text-xs text-muted-foreground sm:block">
                {session.email}
              </p>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <NotificationBell messages={messages} unreadCount={unreadCount} />
              <Button
                asChild
                variant="outline"
                size="sm"
                className="gap-1.5 transition-all hover:border-primary/60 hover:shadow-sm"
              >
                <Link href="/fr" target="_blank">
                  <span className="hidden sm:inline">Voir le site</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </Button>
              <form action={logoutAdminAction}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Déconnexion</span>
                </Button>
              </form>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
          {dbErrorMessage && (
            <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-4 font-mono text-xs text-destructive">
              Diagnostic base de données : {dbErrorMessage}
            </div>
          )}

          {/* 1. CARTES KPI */}
          <section id="overview" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="group rounded-2xl border border-border bg-card/80 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Projets publiés</span>
                <FolderGit2 className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-3 font-mono text-3xl font-bold">{projects.length}</p>
            </div>

            <div className="group rounded-2xl border border-border bg-card/80 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10">
              <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-muted-foreground">Outils & Compétences</span>
                <Layers className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-3 font-mono text-3xl font-bold">{totalSkills}</p>
            </div>

            <div className="group rounded-2xl border border-border bg-card/80 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Certifications</span>
                <Award className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-3 font-mono text-3xl font-bold">{certifications.length}</p>
            </div>

            <div className="group rounded-2xl border border-border bg-card/80 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Messages reçus</span>
                <Mail className="h-4 w-4 text-primary" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <p className="font-mono text-3xl font-bold">{messages.length}</p>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-primary/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                    +{unreadCount}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* 2. GESTION DES PROJETS */}
          <section id="projects" className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 h-fit rounded-2xl border border-border bg-card/80 p-6 shadow-sm transition-all duration-300 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Plus className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Nouveau Projet</h2>
                  <p className="text-xs text-muted-foreground">
                    Publication directe dans le carrousel
                  </p>
                </div>
              </div>

              <form action={createProjectAction} className="space-y-3.5">
                <input
                  name="titleFr"
                  required
                  placeholder="Titre du projet (FR) *"
                  className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
                <input
                  name="subtitleFr"
                  required
                  placeholder="Sous-titre / Accroche (FR) *"
                  className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
                <textarea
                  name="descriptionFr"
                  required
                  rows={3}
                  placeholder="Description technique (FR) *"
                  className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
                />

                <div className="space-y-3 border-t border-border pt-3">
                  <p className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    Traduction Anglaise (Optionnelle)
                  </p>
                  <input
                    name="titleEn"
                    placeholder="Project Title (EN)"
                    className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                  <input
                    name="subtitleEn"
                    placeholder="Subtitle / Tagline (EN)"
                    className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    name="year"
                    defaultValue="2026"
                    placeholder="Année"
                    className="w-full rounded-lg border border-input bg-background px-3.5 py-2 font-mono text-sm focus:border-primary focus:outline-none"
                  />
                  <input
                    name="githubUrl"
                    placeholder="Lien GitHub"
                    className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                </div>

                <input
                  name="stack"
                  placeholder="Technologies (ex: Next.js, Prisma, PostgreSQL)"
                  className="w-full rounded-lg border border-input bg-background px-3.5 py-2 font-mono text-sm focus:border-primary focus:outline-none"
                />

                <input
                  name="imageUrl"
                  placeholder="URL de l'image (ex: https://... ou /projects/apercu.png)"
                  className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none"
                />

                <Button
                  type="submit"
                  className="w-full shadow-md shadow-primary/20 transition-all hover:shadow-lg hover:shadow-primary/30"
                >
                  Publier le projet
                </Button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Catalogue des Projets</h2>
                <span className="rounded-full border border-border bg-card px-3 py-1 font-mono text-xs text-muted-foreground">
                  {projects.length} élément{projects.length > 1 ? 's' : ''}
                </span>
              </div>

              <div className="space-y-3.5">
                {projects.map((proj) => {
                  const hasEn = Boolean(proj.titleEn && proj.subtitleEn);
                  return (
                    <div
                      key={proj.id}
                      className="group flex items-start justify-between gap-4 rounded-2xl border border-border bg-card/80 p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-foreground transition-colors group-hover:text-primary">
                            {proj.titleFr}
                          </h3>
                          <span className="font-mono text-xs text-muted-foreground">
                            ({proj.year})
                          </span>
                          {hasEn ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-primary">
                              <CheckCircle2 className="h-3 w-3" /> FR + EN
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-amber-500">
                              <AlertCircle className="h-3 w-3" /> EN manquant
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{proj.subtitleFr}</p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {proj.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-border bg-background/80 px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          asChild
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary"
                          title="Voir sur le site"
                        >
                          <Link href={`/fr/projets/${proj.slug}`} target="_blank">
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        </Button>
                        <DeleteProjectButton id={proj.id} title={proj.titleFr} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. GESTION DYNAMIQUE DES COMPÉTENCES & CERTIFICATIONS */}
          <section id="skills-certs" className="grid gap-8 lg:grid-cols-2">
            {/* Compétences & Outils */}
                          {/* Compétences & Outils */}
            <div className="rounded-2xl border border-border bg-card/80 p-6 shadow-sm space-y-5 transition-all duration-300 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Compétences & Outils appris</h2>
                  <p className="text-xs text-muted-foreground">
                    Ajoutez un outil à un domaine pour mettre à jour le carrousel
                  </p>
                </div>
              </div>

              <form action={createSkillAction} className="grid gap-2.5 sm:grid-cols-12">
                <select
                  name="categoryId"
                  required
                  className="sm:col-span-6 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                >
                  {skillCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.titleFr}
                    </option>
                  ))}
                </select>
                <input
                  name="name"
                  required
                  placeholder="Outil (ex: Docker, GraphQL...)"
                  className="sm:col-span-4 rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm focus:border-primary focus:outline-none"
                />
                <Button type="submit" size="sm" className="sm:col-span-2">
                  Ajouter
                </Button>
              </form>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {skillCategories.map((cat) => (
                  <div
                    key={cat.id}
                    className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2"
                  >
                    <p className="text-xs font-semibold text-primary">{cat.titleFr}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.skills.map((skill) => (
                        <span
                          key={skill.id}
                          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 font-mono text-[11px]"
                        >
                          {skill.name}
                          <form action={deleteSkillAction} className="inline">
                            <input type="hidden" name="id" value={skill.id} />
                            <button
                              type="submit"
                              className="text-muted-foreground transition-colors hover:text-destructive"
                              title={`Supprimer ${skill.name}`}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </form>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div className="rounded-2xl border border-border bg-card/80 p-6 shadow-sm space-y-5 transition-all duration-300 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Certifications & Accréditations</h2>
                  <p className="text-xs text-muted-foreground">
                    Enregistrez vos nouvelles certifications obtenues
                  </p>
                </div>
              </div>

              <form action={createCertificationAction} className="space-y-2.5">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    name="titleFr"
                    required
                    placeholder="Titre certification (FR) *"
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                  <input
                    name="titleEn"
                    placeholder="Title (EN - optionnel)"
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  <input
                    name="issuer"
                    required
                    placeholder="Organisme (ex: AWS, Cisco) *"
                    className="sm:col-span-2 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                  <input
                    name="year"
                    defaultValue="2026"
                    placeholder="Année"
                    className="rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm focus:border-primary focus:outline-none"
                  />
                </div>
                <input
                  name="verifyUrl"
                  placeholder="Lien de vérification (URL - optionnel)"
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                />
                <Button type="submit" size="sm" className="w-full">
                  Enregistrer la certification
                </Button>
              </form>

              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {certifications.length === 0 ? (
                  <p className="py-4 text-center text-xs text-muted-foreground">
                    Aucune certification enregistrée pour le moment.
                  </p>
                ) : (
                  certifications.map((cert) => (
                    <div
                      key={cert.id}
                      className="flex items-center justify-between rounded-xl border border-border bg-background/60 p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-foreground">{cert.titleFr}</p>
                        <p className="text-muted-foreground">
                          {cert.issuer} • <span className="font-mono text-primary">{cert.year}</span>
                        </p>
                      </div>
                      <form action={deleteCertificationAction}>
                        <input type="hidden" name="id" value={cert.id} />
                        <Button
                          type="submit"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          title="Supprimer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </form>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          {/* 4. MESSAGERIE & JOURNAL D'AUDIT */}
          <section className="grid gap-8 lg:grid-cols-2">
            {/* Boîte de réception */}
            <div
              id="messages"
              className="rounded-2xl border border-border bg-card/80 p-6 shadow-sm space-y-4 transition-all duration-300 hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <Mail className="h-5 w-5 text-primary" />
                  Boîte de réception Contact
                </h2>
                <span className="font-mono text-xs text-muted-foreground">
                  {messages.length} total
                </span>
              </div>

              {messages.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Aucun message reçu pour le moment.
                </p>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                        msg.read
                          ? 'border-border bg-background/50'
                          : 'border-primary/40 bg-primary/5 shadow-sm shadow-primary/5'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-foreground">{msg.name}</span>
                        <a
                          href={`mailto:${msg.email}`}
                          className="font-mono text-primary hover:underline"
                        >
                          {msg.email}
                        </a>
                      </div>
                      <p className="mt-1.5 text-xs font-medium text-foreground">{msg.subject}</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {msg.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
                        {/* Journal d'audit */}
            <div
              id="audit"
              className="h-fit rounded-2xl border border-border bg-card/80 p-6 shadow-sm space-y-4 transition-all duration-300 hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <History className="h-5 w-5 text-primary" />
                  Traçabilité & AuditLog
                </h2>
                <span className="font-mono text-xs text-muted-foreground">Sécurité</span>
              </div>

              <div className="space-y-2.5">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-3 text-xs transition-all duration-200 hover:border-primary/30 hover:bg-background"
                  >
                    <div className="truncate pr-3">
                      <span className="font-mono font-semibold text-primary">[{log.action}]</span>{' '}
                      <span className="text-muted-foreground">{log.details}</span>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                      {new Date(log.createdAt).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
