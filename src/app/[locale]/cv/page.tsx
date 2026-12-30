'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import dynamic from 'next/dynamic';
import { FileText, Download, Palette, Briefcase, Settings, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CVDesignDocument } from '@/components/cv-templates/cv-design-pdf';
import { CVVariant } from '@/data/cv-data';

const PDFViewer = dynamic(
  () => import('@react-pdf/renderer').then((mod) => mod.PDFViewer),
  { ssr: false }
);

const PDFDownloadLink = dynamic(
  () => import('@react-pdf/renderer').then((mod) => mod.PDFDownloadLink),
  { ssr: false }
);

export default function CVStudioPage() {
  const defaultLocale = useLocale() as 'fr' | 'en';
  const [cvLocale, setCvLocale] = React.useState<'fr' | 'en'>(defaultLocale);
  const [variant, setVariant] = React.useState<CVVariant>('fullstack');
  const [accentColor, setAccentColor] = React.useState('#10B981');
  const [showControls, setShowControls] = React.useState(false);

  const variants: Array<{ id: CVVariant; fr: string; en: string }> = [
    { id: 'fullstack', fr: 'Ingénierie Full-Stack', en: 'Full-Stack Engineering' },
    { id: 'si-data', fr: 'Systèmes d\'Information & Data', en: 'Information Systems & Data' },
    { id: 'systems', fr: 'Systèmes, Réseaux & Cloud', en: 'Systems, Networks & Cloud' },
  ];

  const colors = [
    { label: 'Émeraude', value: '#10B981' },
    { label: 'Cramoisi', value: '#EF4444' },
    { label: 'Saphir', value: '#2563EB' },
  ];

  const doc = (
    <CVDesignDocument locale={cvLocale} variant={variant} accentColor={accentColor} />
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-mono text-primary">
            <FileText className="h-3.5 w-3.5" />
            Studio CV // Modèle « CV Design »
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            {defaultLocale === 'fr' ? 'Générateur de CV Dynamique' : 'Dynamic Resume Generator'}
          </h1>
        </div>

        {/* Téléchargement direct - principal CTA */}
        <PDFDownloadLink
          document={doc}
          fileName={`CV_Alioune_Sall_${variant}_${cvLocale.toUpperCase()}.pdf`}
        >
          {({ loading }) => (
            <Button size="lg" className="gap-2 bg-primary hover:bg-primary/90" disabled={loading}>
              <Download className="h-4 w-4" />
              {loading
                ? defaultLocale === 'fr' ? 'Préparation...' : 'Preparing...'
                : defaultLocale === 'fr' ? 'Télécharger le PDF (A4)' : 'Download PDF (A4)'}
            </Button>
          )}
        </PDFDownloadLink>

        {/* Toggle contrôles avancés */}
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => setShowControls(!showControls)}
        >
          <Settings className="h-4 w-4" />
          {showControls ? (
            <>
              <ChevronUp className="h-4 w-4" />
              {defaultLocale === 'fr' ? 'Masquer options' : 'Hide options'}
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" />
              {defaultLocale === 'fr' ? 'Options avancées' : 'Advanced options'}
            </>
          )}
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* PANNEAU DE CONTRÔLE (4 colonnes) - Masqué par défaut */}
        {showControls && (
          <aside className="lg:col-span-4 space-y-6 rounded-xl border border-border bg-card/70 p-6 h-fit animate-slide-down">
            <div className="space-y-2">
              <label className="text-sm font-semibold">
                {defaultLocale === 'fr' ? 'Langue du document' : 'Document Language'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['fr', 'en'] as const).map((lang) => (
                  <Button
                    key={lang}
                    type="button"
                    variant={cvLocale === lang ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCvLocale(lang)}
                  >
                    {lang === 'fr' ? 'Français (FR)' : 'English (EN)'}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-semibold">
                <Briefcase className="h-4 w-4 text-primary" />
                {defaultLocale === 'fr' ? 'Profil ciblé' : 'Target Profile'}
              </label>
              <div className="flex flex-col gap-2">
                {variants.map((v) => (
                  <Button
                    key={v.id}
                    type="button"
                    variant={variant === v.id ? 'default' : 'outline'}
                    size="sm"
                    className="justify-start"
                    onClick={() => setVariant(v.id)}
                  >
                    {v[defaultLocale]}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-semibold">
                <Palette className="h-4 w-4 text-primary" />
                {defaultLocale === 'fr' ? 'Couleur d\'accent' : 'Accent Color'}
              </label>
              <div className="flex gap-3">
                {colors.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setAccentColor(c.value)}
                    className={`h-8 w-8 rounded-full border-2 transition-transform ${
                      accentColor === c.value ? 'scale-110 border-foreground' : 'border-transparent'
                    } bg-[${c.value}]`}
                    title={c.label}
                  />
                ))}
              </div>
            </div>
          </aside>
        )}

        {/* PRÉVISUALISATION A4 EN DIRECT (12 colonnes si contrôles masqués, 8 sinon) */}
        <div className={`${showControls ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-3`}>
          <p className="rounded-lg border border-primary/30 bg-primary/10 px-3.5 py-2 text-xs text-primary lg:hidden">
            {defaultLocale === 'fr'
              ? 'Astuce mobile : utilisez le bouton « Télécharger le PDF (A4) » en haut pour ouvrir le document en plein écran.'
              : 'Mobile tip: use the “Download PDF (A4)” button above to open the document in full screen.'}
          </p>
          <div className="overflow-hidden rounded-xl border border-border bg-card/50 shadow-lg">
            <PDFViewer className="h-[460px] w-full border-0 sm:h-[620px] lg:h-[780px]">
              {doc}
            </PDFViewer>
          </div>
        </div>
      </div>
    </div>
  );
}