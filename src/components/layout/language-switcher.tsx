'use client';

import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const toggleLocale = (newLocale: 'fr' | 'en') => {
    if (newLocale !== locale) {
      router.replace(pathname, { locale: newLocale });
    }
  };

  return (
    <div className="flex items-center rounded-md border border-border bg-card/50 p-0.5 text-xs font-mono">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => toggleLocale('fr')}
        className={`h-7 px-2 text-xs ${
          locale === 'fr'
            ? 'bg-primary text-primary-foreground font-semibold hover:bg-primary/90 hover:text-primary-foreground'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        FR
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => toggleLocale('en')}
        className={`h-7 px-2 text-xs ${
          locale === 'en'
            ? 'bg-primary text-primary-foreground font-semibold hover:bg-primary/90 hover:text-primary-foreground'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        EN
      </Button>
    </div>
  );
}
