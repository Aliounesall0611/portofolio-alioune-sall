'use client';

import { Link, useRouter, usePathname } from '@/i18n/navigation';
import { FileText, Mail, Menu, X, Globe, Sun, Moon, Mail as MailIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useEffect, useRef } from 'react';
import { useTheme } from '@/components/providers/theme-provider';
import { routing } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { SOCIAL_LINKS } from '@/lib/constants';

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

interface StickyHeaderProps {
  locale: 'fr' | 'en';
}

function LanguageSwitcher({ locale }: { locale: 'fr' | 'en' }) {
  const router = useRouter();
  const pathname = usePathname();
  const locales = routing.locales;
  const t = useTranslations('Theme');

  const handleLocaleChange = (newLocale: 'fr' | 'en') => {
    router.push(pathname, { locale: newLocale });
  };

  return (
    <div className="hidden sm:flex items-center gap-1 border border-border rounded-lg bg-background/50 p-1" role="group" aria-label={t('languageLabel')}>
      {locales.map((loc) => (
        <button
          key={loc}
          type="button"
          onClick={() => handleLocaleChange(loc as 'fr' | 'en')}
          className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
            locale === loc
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
          }`}
          aria-current={locale === loc ? 'page' : undefined}
          aria-label={`${loc.toUpperCase()} ${locale === loc ? '(current)' : ''}`}
        >
          {loc.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function ThemeToggle() {
  const { theme, resolvedTheme, setTheme, mounted } = useTheme();
  const t = useTranslations('Theme');

  if (!mounted) return null;

  const icons = {
    light: <Sun className="h-4 w-4" aria-hidden="true" />,
    dark: <Moon className="h-4 w-4" aria-hidden="true" />,
    system: <Globe className="h-4 w-4" aria-hidden="true" />,
  };

  const labels = {
    light: t('light'),
    dark: t('dark'),
    system: t('system'),
  };

  return (
    <div className="hidden sm:flex items-center gap-1 border border-border rounded-lg bg-background/50 p-1" role="group" aria-label={t('themeLabel')}>
      {(['light', 'dark', 'system'] as const).map((tKey) => (
        <button
          key={tKey}
          type="button"
          onClick={() => setTheme(tKey)}
          className={`p-1.5 rounded-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
            theme === tKey
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
          }`}
          aria-label={labels[tKey]}
          aria-pressed={theme === tKey}
        >
          {icons[tKey]}
        </button>
      ))}
    </div>
  );
}

function SocialLink({ href, icon: Icon, label }: { href: string; icon: React.ComponentType<{ className?: string }>; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md"
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </a>
  );
}

export function StickyHeader({ locale }: StickyHeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Focus trap for mobile menu
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        menuTriggerRef.current?.focus();
      }
      if (e.key === 'Tab' && mobileMenuRef.current) {
        const focusableElements = mobileMenuRef.current.querySelectorAll<HTMLElement>(
          'a[href], button, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    // Focus first element on open
    setTimeout(() => {
      const firstFocusable = mobileMenuRef.current?.querySelector<HTMLElement>(
        'a[href], button, [tabindex]:not([tabindex="-1"])'
      );
      firstFocusable?.focus();
    }, 0);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const navLinks = [
    { href: '/projets', label: 'Projets' },
    { href: '/competences', label: 'Compétences' },
    { href: '/parcours', label: 'Parcours' },
    { href: '/blog', label: 'Blog' },
  ];

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b border-border/80 bg-background/80 backdrop-blur-md transition-all duration-300 ${
        scrolled ? 'shadow-md bg-background/95' : 'bg-background/80'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo / Identité */}
        <Link
          href="/"
          className="group flex items-center font-mono text-sm font-bold tracking-tight sm:text-base"
          aria-label="Alioune Sall — Accueil"
        >
          <span className="text-muted-foreground transition-colors group-hover:text-primary" aria-hidden="true">&lt;</span>
          <span className="text-foreground">Alioune</span>
          <span className="ml-1.5 text-primary">lastName</span>
          <span className="text-muted-foreground" aria-hidden="true">=</span>
          <span className="text-emerald-400" aria-hidden="true">&quot;SALL&quot;</span>
          <span className="ml-1 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden="true">/&gt;</span>
        </Link>

        {/* Navigation Desktop */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Navigation principale">
          {navLinks.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md px-2 py-1 ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions droite */}
        <div className="flex items-center gap-3">
          {/* Language Switcher */}
          <LanguageSwitcher locale={locale} />

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* CV */}
          <Button asChild size="sm" className="gap-1.5 font-medium hidden sm:inline-flex">
            <Link href="/cv">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === 'fr' ? 'CV' : 'CV'}</span>
            </Link>
          </Button>

          {/* Contact */}
          <Button asChild size="sm" className="gap-1.5 font-medium hidden sm:inline-flex">
            <Link href="/contact">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === 'fr' ? 'Contact' : 'Contact'}</span>
            </Link>
          </Button>

          {/* Menu Mobile */}
          <div className="flex items-center gap-2 md:hidden">
            <Button
              ref={menuTriggerRef}
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              className="h-9 w-9"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </Button>
          </div>
        </div>

      </div>

      {/* Menu Mobile déroulant */}
      {mobileMenuOpen && (
        <div
          ref={mobileMenuRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu mobile"
          className="md:hidden border-t border-border bg-background px-4 py-4 space-y-4"
        >
          <nav className="flex flex-col space-y-3" aria-label="Navigation mobile">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-muted-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md px-2 py-1"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-4 pt-3 border-t border-border">
            <LanguageSwitcher locale={locale} />
            <ThemeToggle />
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-border">
            <div className="flex items-center gap-4">
              <SocialLink href={SOCIAL_LINKS.github} icon={GithubIcon} label="GitHub" />
              <SocialLink href={SOCIAL_LINKS.linkedin} icon={LinkedinIcon} label="LinkedIn" />
              <SocialLink href={SOCIAL_LINKS.email} icon={MailIcon} label="Email" />
            </div>
            <div className="flex items-center gap-2">
              <Button asChild size="sm" variant="outline" className="gap-1.5">
                <Link href="/cv">
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  CV
                </Link>
              </Button>
              <Button asChild size="sm" className="gap-1.5">
                <Link href="/contact">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  {locale === 'fr' ? 'Contact' : 'Contact'}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}