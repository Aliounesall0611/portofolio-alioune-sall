
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

import {
  logoutAdminAction,
  createProjectAction,
  createSkillAction,
  deleteSkillAction,
  deleteCertificationAction,
} from '@/server/admin-actions';

import { NotificationBell } from '@/components/admin/notification-bell';
import { DeleteProjectButton } from '@/components/admin/delete-project-button';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/layout/theme-toggle';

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
  Trash2,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  // 1. AUTHENTIFICATION
  const session = await getAdminSession();

  if (!session) {
    redirect('/admin/login');
  }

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
  } catch (e) {
    console.error('Info table Certification:', e);
  }


  // 2. RÉCUPÉRATION DES DONNÉES
  const [
    projects,
    skillCategories,
    certifications,
    messages,
    totalMessages,
    unreadCount,
    auditLogs,
  ] = await Promise.all([
    prisma.project.findMany({
      orderBy: { createdAt: 'desc' },
    }),

    prisma.skillCategory.findMany({
      orderBy: { order: 'asc' },
      include: {
        skills: {
          orderBy: { order: 'asc' },
        },
      },
    }),

    prisma.certification.findMany({
      orderBy: { createdAt: 'desc' },
    }),

    prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
      take: 12,
    }),

    prisma.contactMessage.count(),

    prisma.contactMessage.count({
      where: { read: false },
    }),

    prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
  ]);

  const totalSkills = skillCategories.reduce(
    (total, category) => total + category.skills.length,
    0
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">

      {/* SIDEBAR */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-border/80 bg-card/50 p-6 backdrop-blur-xl lg:flex">

        <div className="space-y-8">

          {/* IDENTITÉ */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/40 bg-primary/15 font-mono font-bold text-primary shadow-sm">
              AS
            </div>

            <div>
              <p className="text-sm font-bold">Studio CMS</p>
              <p className="font-mono text-[11px] text-primary">
                v2.1 • Master 1 SI
              </p>
            </div>
          </div>

          {/* NAVIGATION */}
          <nav className="space-y-1.5">

            <a href="#overview" className="flex items-center gap-3 rounded-lg bg-primary/10 px-3.5 py-2.5 text-sm font-medium text-primary">
              <LayoutDashboard className="h-4 w-4" />
              Vue d’ensemble
            </a>

            <a href="#projects" className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm text-muted-foreground transition-all hover:bg-card hover:text-foreground">
              <FolderGit2 className="h-4 w-4 text-primary" />
              Projets & Carrousel
            </a>

            <a href="#skills-certs" className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm text-muted-foreground transition-all hover:bg-card hover:text-foreground">
              <Award className="h-4 w-4 text-primary" />
              Compétences & Certifs
            </a>

            <a href="#messages" className="flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm text-muted-foreground transition-all hover:bg-card hover:text-foreground">
              <span className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-primary" />
                Messagerie
              </span>

              {unreadCount > 0 && (
                <span className="rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] font-bold text-primary-foreground">
                  {unreadCount}
                </span>
              )}
            </a>

            <a href="#audit" className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm text-muted-foreground transition-all hover:bg-card hover:text-foreground">
              <History className="h-4 w-4 text-primary" />
              Journal d’audit
            </a>

            <Link href="/fr/cv" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm text-muted-foreground transition-all hover:bg-card hover:text-foreground">
              <FileText className="h-4 w-4 text-primary" />
              Studio CV A4
            </Link>

          </nav>
        </div>

        {/* STATUT SERVEUR */}
        <div className="space-y-2 rounded-xl border border-border bg-background/70 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative h-2.5 w-2.5 rounded-full bg-primary" />
            </span>
            PostgreSQL Neon
          </div>

          <p className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
            <Database className="h-3 w-3 text-primary" />
            HTTPS Serverless Sync
          </p>
        </div>

      </aside>

      {/* CONTENU PRINCIPAL */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* HEADER */}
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

            <div className="flex items-center gap-2.5">

              <NotificationBell
                messages={messages}
                unreadCount={unreadCount}
              />

              <ThemeToggle />

              <Button asChild variant="outline" size="sm" className="gap-1.5">
                <Link href="/fr" target="_blank" rel="noopener noreferrer">
                  <span className="hidden sm:inline">Voir le site</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </Button>

              <form action={logoutAdminAction}>
                <Button type="submit" variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-destructive">
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Déconnexion</span>
                </Button>
              </form>

            </div>
          </div>
        </header>

        {/* MAIN */}
        <main className="mx-auto w-full max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">

          {/* 1. STATISTIQUES */}
          <section id="overview" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            <div className="rounded-2xl border border-border bg-card/80 p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Projets publiés</span>
                <FolderGit2 className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-3 font-mono text-3xl font-bold">{projects.length}</p>
            </div>

            <div className="rounded-2xl border border-border bg-card/80 p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Outils & Compétences</span>
                <Layers className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-3 font-mono text-3xl font-bold">{totalSkills}</p>
            </div>

            <div className="rounded-2xl border border-border bg-card/80 p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Certifications</span>
                <Award className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-3 font-mono text-3xl font-bold">{certifications.length}</p>
            </div>

            <div className="rounded-2xl border border-border bg-card/80 p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Messages reçus</span>
                <Mail className="h-4 w-4 text-primary" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <p className="font-mono text-3xl font-bold">{totalMessages}</p>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-primary/15 px-2 py-0.5 font-mono text-[11px] text-primary">
                    +{unreadCount} non lus
                  </span>
                )}
              </div>
            </div>

          </section>

          {/* 2. PROJETS */}
          <section id="projects" className="grid gap-8 lg:grid-cols-12">

            {/* FORMULAIRE PROJET */}
            <div className="h-fit rounded-2xl border border-border bg-card/80 p-6 shadow-sm transition-all hover:border-primary/40 lg:col-span-5">

              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Plus className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Nouveau Projet</h2>
                  <p className="text-xs text-muted-foreground">Publication dans le carrousel</p>
                </div>
              </div>

              <form action={createProjectAction} className="space-y-3.5">

                <input name="titleFr" required placeholder="Titre du projet (FR) *" className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none" />

                <input name="subtitleFr" required placeholder="Sous-titre (FR) *" className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none" />

                <textarea name="descriptionFr" required rows={3} placeholder="Description technique (FR) *" className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none" />

                <div className="space-y-3 border-t border-border pt-3">
                  <p className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    Traduction anglaise (optionnelle)
                  </p>

                  <input name="titleEn" placeholder="Project Title (EN)" className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none" />

                  <input name="subtitleEn" placeholder="Subtitle (EN)" className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm focus:border-primary focus:outline-none" />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <input name="year" type="number" defaultValue="2026" placeholder="Année" className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none" />

                  <input name="githubUrl" type="url" placeholder="Lien GitHub" className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none" />
                </div>

                <input name="stack" placeholder="Technologies (Next.js, Prisma...)" className="w-full rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm focus:border-primary focus:outline-none" />

                <input name="imageUrl" type="text" placeholder="URL de l'image du projet" className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none" />

                <Button type="submit" className="w-full shadow-md shadow-primary/20">
                  Publier le projet
                </Button>

              </form>
            </div>

            {/* CATALOGUE */}
            <div className="space-y-4 lg:col-span-7">

              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Catalogue des Projets</h2>
                <span className="rounded-full border border-border bg-card px-3 py-1 font-mono text-xs text-muted-foreground">
                  {projects.length} élément{projects.length > 1 ? 's' : ''}
                </span>
              </div>

              <div className="space-y-3.5">

                {projects.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                    Aucun projet enregistré.
                  </p>
                ) : projects.map((proj) => {

                  const hasEn = Boolean(proj.titleEn && proj.subtitleEn);

                  return (
                    <div key={proj.id} className="group flex items-start justify-between gap-4 rounded-2xl border border-border bg-card/80 p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg">

                      <div className="min-w-0 space-y-2">

                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold group-hover:text-primary">{proj.titleFr}</h3>

                          <span className="font-mono text-xs text-muted-foreground">
                            ({proj.year})
                          </span>

                          {hasEn ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] text-primary">
                              <CheckCircle2 className="h-3 w-3" /> FR + EN
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-500">
                              <AlertCircle className="h-3 w-3" /> EN manquant
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-muted-foreground">{proj.subtitleFr}</p>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {proj.stack.map((tech) => (
                            <span key={tech} className="rounded-md border border-border bg-background px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <Button asChild variant="ghost" size="icon" title="Voir sur le site">
                          <Link href={`/fr/projets/${proj.slug}`} target="_blank" rel="noopener noreferrer">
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

          {/* 3. COMPÉTENCES ET CERTIFICATIONS */}
          <section id="skills-certs" className="grid gap-8 lg:grid-cols-2">

            {/* COMPÉTENCES */}
            <div className="space-y-5 rounded-2xl border border-border bg-card/80 p-6 shadow-sm transition-all hover:border-primary/40">

              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Compétences & Outils appris</h2>
                  <p className="text-xs text-muted-foreground">
                    Ajoutez un outil à un domaine.
                  </p>
                </div>
              </div>

              {/* AJOUT COMPÉTENCE */}
              <form action={createSkillAction} className="grid gap-2.5 sm:grid-cols-12">

                <select name="categoryId" required disabled={skillCategories.length === 0} className="rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none sm:col-span-6">
                  <option value="">Choisir un domaine</option>
                  {skillCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.titleFr}
                    </option>
                  ))}
                </select>

                <input name="name" required placeholder="Outil (Docker, GraphQL...)" className="rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm focus:border-primary focus:outline-none sm:col-span-4" />

                <Button type="submit" disabled={skillCategories.length === 0} size="sm" className="sm:col-span-2">
                  <Plus className="mr-1 h-4 w-4" />
                  Ajouter
                </Button>

              </form>

              {/* LISTE DES CATÉGORIES */}
              <div className="space-y-4">

                {skillCategories.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border p-5 text-center text-xs text-muted-foreground">
                    Aucun domaine de compétence configuré.
                  </p>
                ) : skillCategories.map((cat) => (

                  <div key={cat.id} className="space-y-3 rounded-xl border border-border bg-background/50 p-4">

                    <h3 className="font-semibold text-sm text-primary">
                      {cat.titleFr}
                    </h3>

                    {cat.skills.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        Aucune compétence dans ce domaine.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {cat.skills.map((skill) => (
                          <div key={skill.id} className="flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5">

                            <span className="font-mono text-xs">
                              {skill.name}
                            </span>

                            <form action={deleteSkillAction}>
                              <input type="hidden" name="id" value={skill.id} />
                              <button type="submit" aria-label={`Supprimer ${skill.name}`} className="text-muted-foreground transition-colors hover:text-destructive">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </form>

                          </div>
                        ))}
                      </div>
                    )}

                  </div>
                ))}

              </div>
            </div>

            {/* CERTIFICATIONS */}
            <div className="space-y-5 rounded-2xl border border-border bg-card/80 p-6 shadow-sm transition-all hover:border-primary/40">

              <div className="flex items-center justify-between">

                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <Award className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold">Certifications</h2>
                    <p className="text-xs text-muted-foreground">
                      Certifications enregistrées
                    </p>
                  </div>
                </div>

                <span className="rounded-full border border-border px-3 py-1 font-mono text-xs text-muted-foreground">
                  {certifications.length}
                </span>

              </div>

              {certifications.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                  Aucune certification enregistrée.
                </p>
              ) : (
                <div className="space-y-3">

                  {certifications.map((cert) => (

                    <div key={cert.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/50 p-4">

                      <div className="min-w-0">
                        <p className="break-all font-medium text-sm">
                          Certification #{String(cert.id)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Enregistrement dans la base de données
                        </p>
                      </div>

                      <form action={deleteCertificationAction}>
                        <input type="hidden" name="id" value={cert.id} />

                        <button type="submit" aria-label="Supprimer cette certification" className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </form>

                    </div>

                  ))}

                </div>
              )}

            </div>

          </section>

          {/* 4. MESSAGERIE ET AUDIT */}
          <section className="grid gap-8 lg:grid-cols-2">

            {/* MESSAGERIE */}
            <div id="messages" className="space-y-4 rounded-2xl border border-border bg-card/80 p-6 shadow-sm transition-all hover:border-primary/40">

              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <Mail className="h-5 w-5 text-primary" />
                  Boîte de réception
                </h2>

                <span className="font-mono text-xs text-muted-foreground">
                  {totalMessages} total
                </span>
              </div>

              {messages.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Aucun message reçu.
                </p>
              ) : (

                <div className="space-y-3">

                  {messages.map((msg) => (

                    <div key={msg.id} className={`rounded-xl border p-4 transition-all hover:shadow-md ${msg.read ? 'border-border bg-background/50' : 'border-primary/40 bg-primary/5'}`}>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">

                        <span className="font-semibold">
                          {msg.name}
                        </span>

                        <a href={`mailto:${msg.email}`} className="break-all font-mono text-primary hover:underline">
                          {msg.email}
                        </a>

                      </div>

                      <p className="mt-2 text-xs font-medium">
                        {msg.subject}
                      </p>

                      <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">
                        {msg.message}
                      </p>

                      {!msg.read && (
                        <span className="mt-3 inline-block rounded-full bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary">
                          Non lu
                        </span>
                      )}

                    </div>

                  ))}

                </div>
              )}

              {totalMessages > messages.length && (
                <p className="text-center text-xs text-muted-foreground">
                  Affichage des 12 derniers messages.
                </p>
              )}

            </div>

            {/* JOURNAL D'AUDIT */}
            <div id="audit" className="h-fit space-y-4 rounded-2xl border border-border bg-card/80 p-6 shadow-sm transition-all hover:border-primary/40">

              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <History className="h-5 w-5 text-primary" />
                  Traçabilité & AuditLog
                </h2>

                <span className="font-mono text-xs text-muted-foreground">
                  Sécurité
                </span>
              </div>

              {auditLogs.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Aucune activité enregistrée.
                </p>
              ) : (
                <div className="space-y-2.5">

                  {auditLogs.map((log) => (

                    <div key={log.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 px-4 py-3 text-xs transition-all hover:border-primary/30">

                      <div className="min-w-0 truncate pr-3">
                        <span className="font-mono font-semibold text-primary">
                          [{log.action}]
                        </span>{' '}
                        <span className="text-muted-foreground">
                          {log.details}
                        </span>
                      </div>

                      <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                        {new Date(log.createdAt).toLocaleDateString('fr-FR')}
                      </span>

                    </div>

                  ))}

                </div>
              )}

            </div>

          </section>

        </main>
      </div>
    </div>
  );
}
