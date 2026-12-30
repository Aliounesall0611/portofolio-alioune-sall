import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { StickyHeader } from '@/components/layout/sticky-header';
import { Footer } from '@/components/layout/footer';
import { Providers } from '@/app/providers';
import { geistSans, geistMono } from '@/lib/fonts';
import { SceneWrapper } from '@/components/3d/scene-wrapper';
import '../globals.css';

export const metadata: Metadata = {
  title: 'Alioune Sall | Ingénierie Logicielle & Systèmes d&apos;Information',
  description: 'Portfolio professionnel et académique — Master 1 Systèmes d&apos;Information (UADB)',
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as 'fr' | 'en')) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="font-sans antialiased bg-background text-foreground">
        <Providers>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <NextIntlClientProvider messages={messages}>
              <div className="relative flex min-h-screen flex-col">
                <StickyHeader locale={locale as 'fr' | 'en'} />
                <main className="flex-1">{children}</main>
                <Footer />
                
                {/* 3D Background - Fixed height wrapper prevents CLS */}
                <div className="pointer-events-none fixed inset-0 z-0 h-screen w-screen" aria-hidden="true">
                  <SceneWrapper />
                </div>
              </div>
            </NextIntlClientProvider>
          </ThemeProvider>
        </Providers>
      </body>
    </html>
  );
}