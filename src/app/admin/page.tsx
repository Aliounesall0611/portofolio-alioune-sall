import { redirect } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import {
  logoutAdminAction,
  createProjectAction,
  deleteProjectAction,
} from '@/server/admin-actions';
import {
  LogOut,
  FolderGit2,
  Mail,
  Layers,
  History,
  Plus,
  Trash2,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  const [projects, skillsCount, messages, auditLogs] = await Promise.all([
    prisma.project.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.skill.count(),
    prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 10 }),
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 8 }),
  ]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header Admin */}
      <header className="border-b border-border bg-card/60 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/15 font-mono text-sm font-bold text-primary border border-primary/30">
              AS
            </span>
            <div>
              <p className="text-sm font-semibold">Studio CMS — {session.name}</p>
              <p className="font-mono text-[11px] text-muted-foreground">{session.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link href="/fr" target="_blank">
                Voir le site
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </Button>
            <form action={logoutAdminAction}>
              <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-destructive">
                <LogOut className="h-4 w-4" />
                Déconnexion
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        {/* KPIs */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-sm font-medium">Projets en base</span>
              <FolderGit2 className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold">{projects.length}</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-sm font-medium">Compétences actives</span>
              <Layers className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold">{skillsCount}</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-sm font-medium">Messages reçus</span>
              <Mail className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold">{messages.length}</p>
          </div>
        </section>

        {/* Gestion des Projets (Ajout + Liste bilingue) */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-xl border border-border bg-card p-6 h-fit">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
              <Plus className="h-5 w-5 text-primary" />
              Ajouter un projet
            </h2>
            <form action={createProjectAction} className="space-y-3">
              <input
                name="titleFr"
                required
                placeholder="Titre (FR) *"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
              <input
                name="subtitleFr"
                required
                placeholder="Sous-titre / Accroche (FR) *"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
              <textarea
                name="descriptionFr"
                required
                rows={3}
                placeholder="Description technique (FR) *"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
              <div className="border-t border-border pt-3 space-y-3">
                <p className="font-mono text-xs text-muted-foreground">Version Anglaise (Optionnelle)</p>
                <input
                  name="titleEn"
                  placeholder="Title (EN)"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
                <input
                  name="subtitleEn"
                  placeholder="Subtitle (EN)"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  name="year"
                  defaultValue="2026"
                  placeholder="Année"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
                />
                <input
                  name="githubUrl"
                  placeholder="Lien GitHub"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <input
                name="stack"
                placeholder="Stack (ex: Next.js, Prisma, PostgreSQL)"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
              />
              <Button type="submit" className="w-full">
                Enregistrer en base
              </Button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-lg font-bold">Projets enregistrés & Statut Bilingue</h2>
            {projects.map((proj) => {
              const hasEn = Boolean(proj.titleEn && proj.subtitleEn);
              return (
                <div
                  key={proj.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-border bg-card p-5"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-foreground">{proj.titleFr}</h3>
                      <span className="font-mono text-xs text-muted-foreground">({proj.year})</span>
                      {hasEn ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] text-primary">
                          <CheckCircle2 className="h-3 w-3" /> FR + EN
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-500">
                          <AlertCircle className="h-3 w-3" /> EN manquant
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{proj.subtitleFr}</p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {proj.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded bg-background px-2 py-0.5 font-mono text-[10px] text-muted-foreground border border-border"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <form action={deleteProjectAction}>
                    <input type="hidden" name="id" value={proj.id} />
                    <Button
                      type="submit"
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive"
                      title="Supprimer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </form>
                </div>
              );
            })}
          </div>
        </section>

        {/* Messagerie & Journal d'Audit */}
        <section className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Mail className="h-5 w-5 text-primary" />
              Derniers messages de contact
            </h2>
            {messages.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucun message reçu pour le moment.</p>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-lg border border-border bg-background/60 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">{msg.name}</span>
                      <span className="font-mono text-primary">{msg.email}</span>
                    </div>
                    <p className="text-xs font-medium text-foreground">{msg.subject}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">{msg.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-card p-6 space-y-4 h-fit">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <History className="h-5 w-5 text-primary" />
              Journal d’audit (AuditLog)
            </h2>
            <div className="space-y-2.5">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between rounded-md border border-border bg-background/60 px-3.5 py-2.5 text-xs"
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
  );
}
