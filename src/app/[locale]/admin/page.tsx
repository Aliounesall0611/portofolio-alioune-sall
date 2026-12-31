import { redirect } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import {
  logoutAdminAction,
  deleteSkillAction,
  updateProfileImageAction,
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
import { AdminSidebar } from '@/components/admin/admin-sidebar';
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
  User,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  // Fetch admin user with profile image
  const adminUser = await prisma.adminUser.findUnique({
    where: { id: session.userId },
    select: { profileImageUrl: true },
  });
  const profileImageUrl = adminUser?.profileImageUrl || '/profil.jpg';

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

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <AdminSidebar unreadCount={unreadCount} />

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

          {/* 4b. PHOTO DE PROFIL (À propos) */}
          <section className="rounded-2xl border border-border bg-card/80 p-6 shadow-sm space-y-4 transition-all duration-300 hover:border-primary/40 hover:shadow-md">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <User className="h-5 w-5 text-primary" />
                Photo de profil (Page À propos)
              </h2>
              <span className="font-mono text-xs text-muted-foreground">Admin</span>
            </div>

              <div className="flex items-center gap-6">
              <div className="relative h-32 w-32 overflow-hidden rounded-2xl border-2 border-primary/40 bg-zinc-900 flex-shrink-0">
                <img
                  src={profileImageUrl}
                  alt="Photo de profil actuelle"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="flex-1 space-y-3">
                <p className="text-sm text-muted-foreground">
                  URL actuelle : <code className="font-mono text-xs bg-background px-2 py-1 rounded">{profileImageUrl}</code>
                </p>
                <form action={updateProfileImageAction} className="flex items-center gap-3">
                  <input
                    type="text"
                    name="imageUrl"
                    placeholder="/chemin/vers/image.jpg"
                    defaultValue={profileImageUrl}
                    className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                  <Button type="submit" className="gap-2">
                    Mettre à jour
                  </Button>
                </form>
                <p className="text-xs text-muted-foreground">
                  L'image doit être dans le dossier <code className="font-mono">public/</code> (ex: /profil.jpg, /mon-photo.png)
                </p>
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