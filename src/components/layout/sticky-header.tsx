'use client';

import { Link } from '@/i18n/navigation';
import { FileText, Mail, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePathname } from '@/i18n/navigation';
import { useState, useEffect } from 'react';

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
    >
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V21" />
    </svg>
  );
}

interface StickyHeaderProps {
  locale: 'fr' | 'en';
}

export function StickyHeader({ locale }: StickyHeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
          <span className="text-muted-foreground transition-colors group-hover:text-primary">&lt;</span>
          <span className="text-foreground">Alioune</span>
          <span className="ml-1.5 text-primary">lastName</span>
          <span className="text-muted-foreground">=</span>
          <span className="text-emerald-400">&quot;SALL&quot;</span>
          <span className="ml-1 text-muted-foreground transition-colors group-hover:text-primary">/&gt;</span>
        </Link>

        {/* Navigation Desktop */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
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
        <div className="flex items-center gap-3">
          {/* GitHub */}
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <GithubIcon className="h-4 w-4" />
            <span>GitHub</span>
          </a>

          {/* CV */}
          <Button asChild size="sm" className="gap-1.5 font-medium hidden sm:inline-flex">
            <Link href="/cv">
              <FileText className="h-3.5 w-3.5" />
              <span>{locale === 'fr' ? 'CV' : 'CV'}</span>
            </Link>
          </Button>

          {/* Contact */}
          <Button asChild size="sm" className="gap-1.5 font-medium hidden sm:inline-flex">
            <Link href="/contact">
              <Mail className="h-3.5 w-3.5" />
              <span>{locale === 'fr' ? 'Contact' : 'Contact'}</span>
            </Link>
          </Button>

          {/* Menu Mobile */}
          <div className="flex items-center gap-2 md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="h-9 w-9"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

      </div>

      {/* Menu Mobile déroulant */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-4">
          <nav className="flex flex-col space-y-3">
            {navLinks.map((item) => (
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
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
              >
                <GithubIcon className="h-4 w-4" />
                GitHub
              </a>
              <div className="flex items-center gap-2">
                <Button asChild size="sm" variant="outline" className="gap-1.5">
                  <Link href="/cv">
                    <FileText className="h-3.5 w-3.5" />
                    CV
                  </Link>
                </Button>
                <Button asChild size="sm" className="gap-1.5">
                  <Link href="/contact">
                    <Mail className="h-3.5 w-3.5" />
                    {locale === 'fr' ? 'Contact' : 'Contact'}
                  </Link>
                </Button>
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}