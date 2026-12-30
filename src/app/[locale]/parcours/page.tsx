import { getLocale } from 'next-intl/server';
import { EDUCATION_TIMELINE } from '@/data/portfolio-data';
import { GraduationCap } from 'lucide-react';

export const revalidate = 3600; // ISR - revalidate every hour (static data)

export default async function EducationPage() {
  const locale = (await getLocale()) as 'fr' | 'en';

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-12 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-mono text-primary">
          <GraduationCap className="h-3.5 w-3.5" />
          UADB — Sénégal
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {locale === 'fr' ? 'Parcours Académique' : 'Academic Background'}
        </h1>
        <p className="text-muted-foreground">
          {locale === 'fr'
            ? 'Cursus universitaire en génie logiciel, développement d’applications et systèmes d’information.'
            : 'University curriculum in software engineering, application development, and information systems.'}
        </p>
      </div>

      <div className="relative space-y-8 border-l-2 border-border pl-6 ml-3">
        {EDUCATION_TIMELINE.map((item) => (
          <div key={item.id} className="relative rounded-xl border border-border bg-card/70 p-6">
            <span
              className={`absolute -left-[33px] top-7 h-4 w-4 rounded-full border-2 border-background ${
                item.status === 'in-progress' ? 'bg-amber-500' : 'bg-primary'
              }`}
            />
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-primary">{item.period}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-xs ${
                  item.status === 'in-progress'
                    ? 'bg-amber-500/10 text-amber-500 border border-amber-500/30'
                    : 'bg-primary/10 text-primary border border-primary/30'
                }`}
              >
                {item.status === 'in-progress'
                  ? locale === 'fr' ? 'En cours' : 'In Progress'
                  : locale === 'fr' ? 'Validée' : 'Completed'}
              </span>
            </div>
            <h2 className="text-xl font-bold text-foreground">{item[locale].degree}</h2>
            <p className="mt-1 text-sm font-medium text-muted-foreground">{item.institution}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {item[locale].description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
