import { getTranslations, getLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import { User, MapPin, GraduationCap, Code2, FileText, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const revalidate = 3600; // ISR - revalidate every hour (static content)

export default async function AboutPage() {
  const locale = (await getLocale()) as 'fr' | 'en';
  const t = await getTranslations('About');

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      {/* En-tête */}
      <div className="mb-12 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-mono text-primary">
          <User className="h-3.5 w-3.5" />
          {t('profileVision')}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
          {t('aboutMe')}
        </h1>
      </div>

      {/* Grille principale : Portrait à gauche + Biographie à droite */}
      <div className="grid gap-10 lg:grid-cols-12 items-start">
        {/* COLONNE PORTRAIT (4 colonnes) */}
        <div className="lg:col-span-4 flex flex-col items-center space-y-5 rounded-2xl border border-border bg-card/80 p-6 text-center shadow-lg backdrop-blur-md">
          <div className="relative">
            {/* Halo décoratif */}
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-primary/60 via-emerald-400/20 to-primary/40 blur-sm" />
            <div className="relative h-56 w-56 overflow-hidden rounded-2xl border-2 border-primary/40 bg-zinc-900">
              <Image
                src="/profil.jpg"
                alt="Alioune Sall"
                fill
                priority
                className="object-cover object-top"
                sizes="224px"
              />
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-bold text-foreground">Alioune Sall</h2>
            <p className="font-mono text-xs text-primary">
              Master 1 — Systèmes d’Information
            </p>
          </div>

          <div className="w-full space-y-2 border-t border-border pt-4 text-left text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 shrink-0 text-primary" />
              <span>Université Alioune Diop de Bambey (UADB)</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-primary" />
              <span>Bambey / Bambey, Sénégal</span>
            </div>
            <div className="flex items-center gap-2">
              <Code2 className="h-4 w-4 shrink-0 text-primary" />
              <span>Full-Stack, SI, Data & Cloud</span>
            </div>
          </div>

          <div className="flex w-full gap-2 pt-2">
            <Button asChild size="sm" className="flex-1 gap-1.5">
              <Link href="/cv">
                <FileText className="h-3.5 w-3.5" />
                CV PDF
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="flex-1 gap-1.5">
              <Link href="/contact">
                <Mail className="h-3.5 w-3.5" />
                Contact
              </Link>
            </Button>
          </div>
        </div>

        {/* COLONNE BIOGRAPHIE & APPROCHE (8 colonnes) */}
        <div className="lg:col-span-8 space-y-6 rounded-2xl border border-border bg-card/70 p-6 sm:p-8 backdrop-blur-md">
          <h3 className="text-xl font-bold text-foreground">
            {t('designingReliableSystems')}
          </h3>

          <div className="space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <p>
              {t('bio1')}
            </p>
            <p>
              {t('bio2')}
            </p>
          </div>

          <div className="grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-background/60 p-4">
              <p className="font-mono text-xs text-primary">01 // Ingénierie Logicielle</p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {t('cleanArchitecture')}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t('cleanArchitectureDesc')}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-background/60 p-4">
              <p className="font-mono text-xs text-primary">02 // Systèmes d’Information</p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {t('modelingDecisionSupport')}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t('modelingDecisionSupportDesc')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
