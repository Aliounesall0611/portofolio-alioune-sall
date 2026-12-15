'use client';

import * as React from 'react';
import { Moon, Sun, Monitor } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/components/providers/theme-provider';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const t = useTranslations('Theme');
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="h-9 w-24 rounded-md border border-border bg-card/50" />;
  }

  return (
    <div
      className="flex items-center rounded-md border border-border bg-card/50 p-0.5"
      role="group"
      aria-label={t('label')}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme('light')}
        title={t('light')}
        className={`h-7 w-7 ${theme === 'light' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
      >
        <Sun className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme('dark')}
        title={t('dark')}
        className={`h-7 w-7 ${theme === 'dark' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
      >
        <Moon className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme('system')}
        title={t('system')}
        className={`h-7 w-7 ${theme === 'system' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
      >
        <Monitor className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
