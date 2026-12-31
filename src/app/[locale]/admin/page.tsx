import * as React from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import {
  logoutAdminAction,
  deleteSkillAction,
} from '@/server/admin-actions';
import { NotificationBell } from '@/components/admin/notification-bell';
import {
  EditableProjectCard,
  EditableCertificationCard,
} from '@/components/admin/editable-items';
import { getAdminDashboardData } from '@/lib/data-access-server';
import {
  CreateProjectForm,
  CreateSkillForm,
  CreateCertificationForm,
  BlogCrudSection,
} from '@/components/admin/dynamic-forms';
import {
  LogOut,
  FolderGit2,
  Mail,
  History,
  LayoutDashboard,
  Database,
  FileText,
  X,
  BookOpen,
  ExternalLink,
  Award,
  Layers,
  Menu,
  ChevronLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  // Use cached data access for admin dashboard
  let projects: Awaited<ReturnType<typeof prisma.project.findMany>> = [];
  let skillCategories: Array<{
    id: string;
    titleFr: string;
    skills: Array<{ id: string; name: string }>;
  }> = [];
  let certifications: Awaited<ReturnType<typeof prisma.certification.findMany>> = [];
  let messages: Awaited<ReturnType<typeof prisma.contactMessage.findMany>> = [];
  let auditLogs: Awaited<ReturnType<typeof prisma.auditLog.findMany>> = [];
  let blogPosts: Awaited<ReturnType<typeof prisma.blogPost.findMany>> = [];
  let dbErrorMessage: string | null = null;

  try {
    const data = await getAdminDashboardData();
    projects = data.projects;
    skillCategories = data.skillCategories;
    certifications = data.certifications;
    messages = data.messages;
    auditLogs = data.auditLogs;
    blogPosts = data.blogPosts;
  } catch (err) {
    dbErrorMessage = err instanceof Error ? err.message : String(err);
    console.error('Erreur chargement dashboard admin:', dbErrorMessage);
  }


  const totalSkills = skillCategories.reduce((acc, cat) => acc + cat.skills.length, 0);
  const unreadCount = messages.filter((m) => !m.read).length;
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Mobile drawer trigger */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Ouvrir le menu">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent className="w-64 p-0 bg-card border-r border-border">
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <p className="font-mono text-sm font-bold tracking-tight">
                <span className="text-muted-foreground">&lt;</span>
                <span className="text-foreground">Alioune</span>{' '}
                <span className="text-primary">lastName</span>
                <span className="text-muted-foreground">=</span>
                <span className="text-emerald-400">&quot;SALL&quot;</span>
                <span className="text-muted-foreground">/&gt;</span>
              </p>
              <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)} aria-label="Fermer le menu">
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              <p className="font-mono text-[11px] text-primary">Studio CMS • Master 1 SI</p>
              <nav className="space-y-1.5">
                <a
                  href="#overview"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-3 rounded-lg bg-primary/10 px-3.5 py-2.5 text-sm font-medium text-primary transition-all"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Vue d'ensemble
                </a>
                <a
                  href="#projects"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-card hover:text-foreground"
                >
                  <FolderGit2 className="h-4 w-4 text-primary/80" />
                  Projets & Carrousel
                </a>
                <a
                  href="#skills-certs"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-card hover:text-foreground"
                >
                  <Award className="h-4 w-4 text-primary/80" />
                  Compétences & Certifs
                </a>
                <a
                  href="#blog"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-card hover:text-foreground"
                >
                  <BookOpen className="h-4 w-4 text-primary/80" />
                  Articles de Blog
                </a>
                <a
                  href="#messages"
                  onClick={() => setSidebarOpen(false)}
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
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-card hover:text-foreground"
                >
                  <History className="h-4 w-4 text-primary/80" />
                  Journal d'audit
                </a>
                <a
                  href="/fr/cv"
                  target="_blank"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-card hover:text-foreground"
                >
                  <FileText className="h-4 w-4 text-primary/80" />
                  Studio CV A4
                </a>
              </nav>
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
            </div>
          </div>
        </SheetContent>
      </Sheet>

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
              Vue d'ensemble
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
              href="#blog"
              className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-card hover:text-foreground"
            >
              <BookOpen className="h-4 w-4 text-primary/80" />
              Articles de Blog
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
              Journal d'audit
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
                <span className="text-xs font-medium text-muted-foreground">Articles de Blog</span>
                <BookOpen className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-3 font-mono text-3xl font-bold">{blogPosts.length}</p>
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
            <CreateProjectForm />
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Catalogue des Projets</h2>
                <span className="rounded-full border border-border bg-card px-3 py-1 font-mono text-xs text-muted-foreground">
                  {projects.length} élément{projects.length > 1 ? 's' : ''}
                </span>
              </div>

              <div className="space-y-3.5">
                {projects.map((proj) => (
                  <EditableProjectCard key={proj.id} proj={proj} />
                ))}
              </div>
            </div>
          </section>

          {/* 3. COMPÉTENCES & CERTIFICATIONS */}
          <section id="skills-certs" className="grid gap-8 lg:grid-cols-2">
            {/* Compétences & Outils */}
            <div className="space-y-5">
              <CreateSkillForm skillCategories={skillCategories} />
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
            <div className="space-y-5">
              <CreateCertificationForm />
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {certifications.length === 0 ? (
                  <p className="py-4 text-center text-xs text-muted-foreground">
                    Aucune certification enregistrée pour le moment.
                  </p>
                ) : (
                  certifications.map((cert) => (
                    <EditableCertificationCard key={cert.id} cert={cert} />
                  ))
                )}
              </div>
            </div>
          </section>

          {/* 4. GESTION CRUD DES ARTICLES DE BLOG */}
          <BlogCrudSection posts={blogPosts} />

          {/* 5. MESSAGERIE & JOURNAL D'AUDIT */}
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
                        <span className="flex items-center gap-1.5 font-semibold text-foreground truncate">
                          <Mail className="h-3 w-3 shrink-0 text-primary" />
                          {msg.name}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                          {new Date(msg.createdAt).toLocaleDateString('fr-FR')}
                        </span>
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