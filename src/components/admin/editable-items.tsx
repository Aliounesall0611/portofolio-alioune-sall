'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ExternalLink,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DeleteProjectButton } from '@/components/admin/delete-project-button';
import {
  updateProjectAction,
  updateCertificationAction,
  deleteCertificationAction,
} from '@/server/admin-actions';
import { useAction } from '@/hooks/use-action';

export interface AdminProjectItem {
  id: string;
  slug: string;
  year: string;
  status: string;
  imageUrl: string | null;
  githubUrl: string | null;
  demoUrl: string | null;
  stack: string[];
  titleFr: string;
  subtitleFr: string;
  descriptionFr: string;
  titleEn: string | null;
  subtitleEn: string | null;
}

export function EditableProjectCard({ proj }: { proj: AdminProjectItem }) {
  const [editing, setEditing] = React.useState(false);
  const hasEn = Boolean(proj.titleEn && proj.subtitleEn);

  const { execute: executeUpdate, isPending: isUpdating } = useAction({
    action: updateProjectAction,
    mode: 'inline',
  });

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await executeUpdate(formData);
    setEditing(false);
  };

  if (editing) {
    return (
      <form
        onSubmit={handleUpdate}
        className="space-y-3 rounded-2xl border border-primary/60 bg-card p-5 shadow-lg shadow-primary/10"
      >
        <input type="hidden" name="id" value={proj.id} />

        <div className="flex items-center justify-between border-b border-border pb-2">
          <span className="font-mono text-xs font-semibold text-primary">
            Modification : {proj.titleFr}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setEditing(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <input
            name="titleFr"
            required
            defaultValue={proj.titleFr}
            placeholder="Titre (FR)"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <input
            name="titleEn"
            defaultValue={proj.titleEn || ''}
            placeholder="Title (EN)"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <input
            name="subtitleFr"
            required
            defaultValue={proj.subtitleFr}
            placeholder="Sous-titre (FR)"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <input
            name="subtitleEn"
            defaultValue={proj.subtitleEn || ''}
            placeholder="Subtitle (EN)"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>

        <textarea
          name="descriptionFr"
          required
          rows={3}
          defaultValue={proj.descriptionFr}
          placeholder="Description technique (FR)"
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
        />

        <div className="grid gap-2.5 sm:grid-cols-3">
          <input
            name="year"
            defaultValue={proj.year}
            placeholder="Année"
            className="rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm focus:border-primary focus:outline-none"
          />
          <select
            name="status"
            defaultValue={proj.status}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
          >
            <option value="completed">Réalisé</option>
            <option value="in-progress">En cours</option>
          </select>
          <input
            name="imageUrl"
            defaultValue={proj.imageUrl || ''}
            placeholder="Image (/portofolio.png)"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <input
            name="githubUrl"
            defaultValue={proj.githubUrl || ''}
            placeholder="URL GitHub"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <input
            name="demoUrl"
            defaultValue={proj.demoUrl || ''}
            placeholder="URL Démo en direct (Vercel)"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>

        <input
          name="stack"
          defaultValue={proj.stack.join(', ')}
          placeholder="Technologies séparées par des virgules"
          className="w-full rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm focus:border-primary focus:outline-none"
        />

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" size="sm" onClick={() => setEditing(false)}>
            Annuler
          </Button>
          <Button type="submit" size="sm" className="gap-1.5" isLoading={isUpdating} loadingText="Enregistrement…">
            <Check className="h-4 w-4" />
            Enregistrer les modifications
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="group flex items-start justify-between gap-4 rounded-2xl border border-border bg-card/80 p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-bold text-foreground transition-colors group-hover:text-primary">
            {proj.titleFr}
          </h3>
          <span className="font-mono text-xs text-muted-foreground">({proj.year})</span>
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
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setEditing(true)}
          className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary"
          title="Modifier ce projet"
        >
          <Pencil className="h-4 w-4" />
        </Button>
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
}

export interface AdminCertificationItem {
  id: string;
  titleFr: string;
  titleEn: string | null;
  issuer: string;
  year: string;
  verifyUrl: string | null;
}

export function EditableCertificationCard({ cert }: { cert: AdminCertificationItem }) {
  const [editing, setEditing] = React.useState(false);

  const { execute: executeUpdate, isPending: isUpdating } = useAction({
    action: updateCertificationAction,
    mode: 'inline',
  });

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await executeUpdate(formData);
    setEditing(false);
  };

  if (editing) {
    return (
      <form
        onSubmit={handleUpdate}
        className="space-y-2.5 rounded-xl border border-primary/60 bg-card p-3.5 text-xs"
      >
        <input type="hidden" name="id" value={cert.id} />
        <div className="grid gap-2 sm:grid-cols-2">
          <input
            name="titleFr"
            required
            defaultValue={cert.titleFr}
            placeholder="Titre (FR)"
            className="rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs focus:border-primary focus:outline-none"
          />
          <input
            name="titleEn"
            defaultValue={cert.titleEn || ''}
            placeholder="Title (EN)"
            className="rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs focus:border-primary focus:outline-none"
          />
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <input
            name="issuer"
            required
            defaultValue={cert.issuer}
            placeholder="Organisme"
            className="sm:col-span-2 rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs focus:border-primary focus:outline-none"
          />
          <input
            name="year"
            defaultValue={cert.year}
            placeholder="Année"
            className="rounded-lg border border-input bg-background px-2.5 py-1.5 font-mono text-xs focus:border-primary focus:outline-none"
          />
        </div>
        <input
          name="verifyUrl"
          defaultValue={cert.verifyUrl || ''}
          placeholder="URL de vérification"
          className="w-full rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs focus:border-primary focus:outline-none"
        />

        <div className="flex justify-end gap-1.5 pt-1">
          <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
            Annuler
          </Button>
          <Button type="submit" size="sm" className="gap-1" isLoading={isUpdating} loadingText="Enregistrement…">
            <Check className="h-3.5 w-3.5" />
            Enregistrer
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-background/60 p-3 text-xs transition-all hover:border-primary/40">
      <div>
        <p className="font-bold text-foreground">{cert.titleFr}</p>
        <p className="text-muted-foreground">
          {cert.issuer} • <span className="font-mono text-primary">{cert.year}</span>
        </p>
      </div>

      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setEditing(true)}
          className="h-7 w-7 text-muted-foreground hover:text-primary"
          title="Modifier cette certification"
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>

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
    </div>
  );
}