import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ArrowRight, FileText, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  const t = useTranslations('Hero');

  return (
    <section className="relative flex min-h-[calc(100vh-4rem)] items-center overflow-hidden">
      {/* Grille architecturale subtile en arrière-plan (servira aussi de fallback 2D) */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#27272a33_1px,transparent_1px),linear-gradient(to_bottom,#27272a33_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-6">
          <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-mono text-primary">
            {t('badge')}
          </div>

          <div className="space-y-2">
            <p className="text-lg text-muted-foreground">{t('greeting')}</p>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl text-foreground">
              {t('name')}
            </h1>
            <h2 className="text-xl font-medium text-primary sm:text-2xl">
              {t('role')}
            </h2>
          </div>

          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t('description')}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Button asChild size="lg" className="gap-2">
              <Link href="/projets">
                {t('ctaProjects')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>

            <Button asChild variant="outline" size="lg" className="gap-2 bg-card/50 backdrop-blur-sm">
              <Link href="/cv">
                <FileText className="h-4 w-4" />
                {t('ctaCv')}
              </Link>
            </Button>

            <Button asChild variant="ghost" size="lg" className="gap-2">
              <Link href="/contact">
                <Mail className="h-4 w-4" />
                {t('ctaContact')}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
