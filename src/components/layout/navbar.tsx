'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { Menu, X, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LanguageSwitcher } from './language-switcher';
import { ThemeToggle } from './theme-toggle';

export function Navbar() {
  const t = useTranslations('Navigation');
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { href: '/a-propos', label: t('about') },
    { href: '/competences', label: t('skills') },
    { href: '/projets', label: t('projects') },
    { href: '/parcours', label: t('education') },
    { href: '/blog', label: t('blog') },
    { href: '/contact', label: t('contact') },
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 w-full border-b bg-background/80 backdrop-blur-md transition-shadow duration-200 ${
      scrolled ? 'shadow-md border-border/50' : 'border-border/80'
    }`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Identité / Logo */}
                <Link
          href="/"
          className="group flex items-center font-mono text-sm font-bold tracking-tight sm:text-base"
          aria-label="Alioune Sall — Accueil"
        >
          <span className="text-muted-foreground transition-colors group-hover:text-primary">&lt;</span>
          <span className="text-foreground">Alioune</span>
          <span className="ml-1.5 text-primary">lastName</span>
          <span className="text-muted-foreground">=</span>
          <span className="text-emerald-400">&quot;SALL&quot;</span>
          <span className="ml-1 text-muted-foreground transition-colors group-hover:text-primary">/&gt;</span>
        </Link>


        {/* Liens Desktop */}
        <nav className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions droite */}
        <div className="hidden md:flex items-center gap-3">
          <LanguageSwitcher />
          <ThemeToggle />
          <Button asChild size="sm" className="gap-1.5 font-medium">
            <Link href="/cv">
              <FileText className="h-4 w-4" />
              {t('cv')}
            </Link>
          </Button>
        </div>

        {/* Bouton Menu Mobile */}
        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Menu Mobile déroulant */}
      {mobileMenuOpen && (
        <div className="border-b border-border bg-card px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-muted-foreground hover:text-primary"
              >
                {item.label}
              </Link>
            ))}
            <div className="flex items-center justify-between pt-3 border-t border-border">
              <ThemeToggle />
              <Button asChild size="sm" onClick={() => setMobileMenuOpen(false)}>
                <Link href="/cv">{t('cv')}</Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
