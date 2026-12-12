import { getLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { User, Terminal, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default async function AboutPage() {
  const locale = (await getLocale()) as 'fr' | 'en';

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-mono text-primary">
          <User className="h-3.5 w-3.5" />
          {locale === 'fr' ? 'Profil & Vision Ingénieur' : 'Profile & Engineering Vision'}
        </div>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {locale === 'fr' ? 'À propos de moi' : 'About Me'}
        </h1>

        <div className="space-y-4 rounded-xl border border-border bg-card/70 p-6 sm:p-8 leading-relaxed text-muted-foreground">
          <p>
            {locale === 'fr'
              ? 'Titulaire d’une Licence en Développement et Administration d’Applications (D2A) et actuellement étudiant en Master 1 Systèmes d’Information à l’Université Alioune Diop de Bambey (UADB), je me spécialise dans la conception d’architectures logicielles fiables et performantes.'
              : 'Holding a Bachelor’s degree in Application Development and Administration and currently pursuing a Master 1 in Information Systems at Alioune Diop University of Bambey (UADB), I specialize in designing reliable and high-performance software architectures.'}
          </p>
          <p>
            {locale === 'fr'
              ? 'Mon approche allie rigueur de modélisation des données (UML, Merise, PostgreSQL, Oracle), maîtrise du développement web moderne (Next.js, TypeScript, React) et administration d’environnements Linux et Cloud.'
              : 'My approach combines rigorous data modeling (UML, Merise, PostgreSQL, Oracle), modern web engineering (Next.js, TypeScript, React), and Linux & Cloud infrastructure administration.'}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 pt-2">
          <div className="rounded-xl border border-border bg-card/50 p-5">
            <Terminal className="mb-2 h-5 w-5 text-primary" />
            <h2 className="font-semibold text-foreground">
              {locale === 'fr' ? 'Rigueur & Architecture' : 'Rigor & Architecture'}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {locale === 'fr'
                ? 'Code maintenable, typage strict, sécurité côté serveur et performance mesurable.'
                : 'Maintainable code, strict typing, server-side security, and measurable performance.'}
            </p>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-primary/30 bg-primary/5 p-5">
            <div>
              <h2 className="font-semibold text-foreground">
                {locale === 'fr' ? 'Objectif Académique & Pro' : 'Academic & Career Goal'}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {locale === 'fr'
                  ? 'Poursuite vers un Master 2 en Informatique / Systèmes d’Information et contribution à des projets d’envergure.'
                  : 'Advancing toward a Master 2 in Computer Science / Information Systems and contributing to high-impact projects.'}
              </p>
            </div>
            <Button asChild variant="link" className="mt-3 w-fit px-0 text-primary">
              <Link href="/parcours">
                {locale === 'fr' ? 'Voir mon parcours détaillé' : 'View detailed background'}
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
