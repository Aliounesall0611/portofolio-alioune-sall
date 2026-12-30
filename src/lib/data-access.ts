import { prisma } from './prisma';
import { unstable_cache, revalidateTag } from 'next/cache';

/**
 * Data access layer with Next.js cache integration
 * Uses unstable_cache for server-side caching with revalidation
 */

// Cache configuration
const CACHE_TAGS = {
  projects: 'projects',
  skills: 'skills',
  certifications: 'certifications',
  blogPosts: 'blog-posts',
  education: 'education',
  adminDashboard: 'admin-dashboard',
} as const;

const REVALIDATE_TIME = {
  short: 60,      // 1 minute
  medium: 300,    // 5 minutes
  long: 3600,     // 1 hour
  static: 86400,  // 24 hours
} as const;

/**
 * Get published projects with caching
 */
export const getPublishedProjects = unstable_cache(
  async () => {
    return prisma.project.findMany({
      where: { status: 'completed' },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        slug: true,
        year: true,
        status: true,
        imageUrl: true,
        stack: true,
        githubUrl: true,
        demoUrl: true,
        titleFr: true,
        subtitleFr: true,
        descriptionFr: true,
        titleEn: true,
        subtitleEn: true,
        descriptionEn: true,
        createdAt: true,
      },
    });
  },
  ['published-projects'],
  { tags: [CACHE_TAGS.projects], revalidate: REVALIDATE_TIME.medium }
);

/**
 * Get all projects for admin with caching
 */
export const getAllProjects = unstable_cache(
  async () => {
    return prisma.project.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        slug: true,
        year: true,
        status: true,
        imageUrl: true,
        githubUrl: true,
        demoUrl: true,
        stack: true,
        titleFr: true,
        subtitleFr: true,
        descriptionFr: true,
        titleEn: true,
        subtitleEn: true,
        createdAt: true,
      },
    });
  },
  ['all-projects'],
  { tags: [CACHE_TAGS.projects], revalidate: REVALIDATE_TIME.short }
);

/**
 * Get skill categories with skills
 */
export const getSkillCategories = unstable_cache(
  async () => {
    return prisma.skillCategory.findMany({
      orderBy: { order: 'asc' },
      include: {
        skills: { orderBy: { order: 'asc' } },
      },
    });
  },
  ['skill-categories'],
  { tags: [CACHE_TAGS.skills], revalidate: REVALIDATE_TIME.long }
);

/**
 * Get certifications
 */
export const getCertifications = unstable_cache(
  async () => {
    return prisma.certification.findMany({
      orderBy: { createdAt: 'desc' },
    });
  },
  ['certifications'],
  { tags: [CACHE_TAGS.certifications], revalidate: REVALIDATE_TIME.medium }
);

/**
 * Get published blog posts
 */
export const getPublishedBlogPosts = unstable_cache(
  async (limit?: number) => {
    return prisma.blogPost.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        slug: true,
        titleFr: true,
        titleEn: true,
        excerptFr: true,
        excerptEn: true,
        contentFr: true,
        contentEn: true,
        tags: true,
        createdAt: true,
      },
    });
  },
  ['published-blog-posts'],
  { tags: [CACHE_TAGS.blogPosts], revalidate: REVALIDATE_TIME.medium }
);

/**
 * Get single blog post by slug
 */
export const getBlogPostBySlug = unstable_cache(
  async (slug: string) => {
    return prisma.blogPost.findUnique({
      where: { slug, published: true },
    });
  },
  ['blog-post-by-slug'],
  { tags: [CACHE_TAGS.blogPosts], revalidate: REVALIDATE_TIME.medium }
);

/**
 * Get project by slug
 */
export const getProjectBySlug = unstable_cache(
  async (slug: string) => {
    return prisma.project.findUnique({
      where: { slug },
    });
  },
  ['project-by-slug'],
  { tags: [CACHE_TAGS.projects], revalidate: REVALIDATE_TIME.medium }
);

/**
 * Get admin dashboard data (all in one query for efficiency)
 */
export const getAdminDashboardData = unstable_cache(
  async () => {
    const [projects, skillCategories, certifications, messages, auditLogs, blogPosts] = await Promise.all([
      prisma.project.findMany({
        orderBy: { createdAt: 'desc' },
        select: { id: true, slug: true, year: true, status: true, imageUrl: true, githubUrl: true, demoUrl: true, stack: true, titleFr: true, subtitleFr: true, descriptionFr: true, titleEn: true, subtitleEn: true, descriptionEn: true, featured: true, problemFr: true, objectivesFr: true, problemEn: true, objectivesEn: true, createdAt: true, updatedAt: true },
      }),
      prisma.skillCategory.findMany({
        orderBy: { order: 'asc' },
        include: { skills: { orderBy: { order: 'asc' } } },
      }),
      prisma.certification.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 12 }),
      prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 8 }),
      prisma.blogPost.findMany({ orderBy: { createdAt: 'desc' } }),
    ]);

    return { projects, skillCategories, certifications, messages, auditLogs, blogPosts };
  },
  ['admin-dashboard'],
  { tags: [CACHE_TAGS.adminDashboard], revalidate: REVALIDATE_TIME.short }
);

/**
 * Invalidate cache tags - call after mutations (server-side only)
 */
export function invalidateCache(...tags: string[]) {
  tags.forEach((tag) => {
    (revalidateTag as (tag: string) => void)(tag);
  });
}

// Helper to invalidate specific cache tags after mutations
export const invalidateProjectsCache = () => invalidateCache(CACHE_TAGS.projects);
export const invalidateSkillsCache = () => invalidateCache(CACHE_TAGS.skills);
export const invalidateCertificationsCache = () => invalidateCache(CACHE_TAGS.certifications);
export const invalidateBlogPostsCache = () => invalidateCache(CACHE_TAGS.blogPosts);
export const invalidateAdminDashboardCache = () => invalidateCache(CACHE_TAGS.adminDashboard);