import type { MetadataRoute } from 'next';
import { PROJECTS } from '@/data/portfolio-data';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://vercel.app';
  const locales = ['fr', 'en'];
  const staticRoutes = ['', '/a-propos', '/competences', '/projets', '/parcours', '/blog', '/contact', '/cv'];

  const staticEntries: MetadataRoute.Sitemap = locales.flatMap((locale) =>
    staticRoutes.map((route) => ({
      url: `${baseUrl}/${locale}${route}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: route === '' ? 1 : 0.8,
    }))
  );

  const projectEntries: MetadataRoute.Sitemap = locales.flatMap((locale) =>
    PROJECTS.map((project) => ({
      url: `${baseUrl}/${locale}/projets/${project.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    }))
  );

  return [...staticEntries, ...projectEntries];
}
