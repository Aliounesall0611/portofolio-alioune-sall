import { getLocale } from 'next-intl/server';
import { SKILL_CATEGORIES } from '@/data/portfolio-data';
import { Layers } from 'lucide-react';

export const revalidate = 3600; // ISR - revalidate every hour (static data)

export default async function SkillsPage() {
  const locale = (await getLocale()) as 'fr' | 'en';

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-12 max-w-2xl space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-mono text-primary">
          <Layers className="h-3.5 w-3.5" />
          {locale === 'fr' ? 'Stack Technique & Ingénierie' : 'Technical Stack & Engineering'}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {locale === 'fr' ? 'Compétences Techniques' : 'Technical Skills'}
        </h1>
        <p className="text-muted-foreground">
          {locale === 'fr'
            ? 'Technologies, langages et environnements maîtrisés à travers mes projets académiques et professionnels.'
            : 'Technologies, languages, and environments mastered across my academic and professional projects.'}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {SKILL_CATEGORIES.map((category) => (
          <div
            key={category.id}
            className="rounded-xl border border-border bg-card/70 p-6 backdrop-blur-sm transition-colors hover:border-primary/50"
          >
            <h2 className="mb-4 text-lg font-semibold text-foreground">
              {category[locale]}
            </h2>
            <div className="flex flex-wrap gap-2">
              {category.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-border bg-background/80 px-3 py-1.5 font-mono text-xs text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
