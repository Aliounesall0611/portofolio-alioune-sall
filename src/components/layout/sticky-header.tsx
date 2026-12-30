'use client';

import { Link, useRouter, usePathname } from '@/i18n/navigation';
import { FileText, Mail, Menu, X, Globe, Sun, Moon, Mail as MailIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useEffect, useRef } from 'react';
import { useTheme } from '@/components/providers/theme-provider';
import { routing } from '@/i18n/routing';
import { useTranslations } from 'next-intl';

// Icône GitHub personnalisée
function GithubIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V21" />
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
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function TwitterIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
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
              <SocialLink href="https://github.com" icon={GithubIcon} label="GitHub" />
              <SocialLink href="https://linkedin.com" icon={LinkedinIcon} label="LinkedIn" />
              <SocialLink href="https://twitter.com" icon={TwitterIcon} label="Twitter" />
              <SocialLink href="mailto:contact@aliounesall.dev" icon={MailIcon} label="Email" />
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