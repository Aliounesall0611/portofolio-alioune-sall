import { prisma } from './prisma';

export async function getPublishedBlogPostsPaginated(
  cursor?: string,
  limit: number = 10
) {
  return prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { createdAt: 'desc' },
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    skip: cursor ? 1 : 0,
    select: {
      id: true,
      slug: true,
      titleFr: true,
      titleEn: true,
      excerptFr: true,
      excerptEn: true,
      tags: true,
      createdAt: true,
    },
  });
}

export async function getPublishedProjectsPaginated(
  cursor?: string,
  limit: number = 10
) {
  return prisma.project.findMany({
    where: { status: 'completed' },
    orderBy: { createdAt: 'desc' },
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    skip: cursor ? 1 : 0,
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
}