'use client';

import * as React from 'react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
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
import { logoutAdminAction } from '@/server/admin-actions';

interface AdminSidebarProps {
  unreadCount: number;
}

export function AdminSidebar({ unreadCount }: AdminSidebarProps) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  return (
    <>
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
                <Link
                  href="/fr/cv"
                  target="_blank"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-card hover:text-foreground"
                >
                  <FileText className="h-4 w-4 text-primary/80" />
                  Studio CV A4
                </Link>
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
    </>
  );
}