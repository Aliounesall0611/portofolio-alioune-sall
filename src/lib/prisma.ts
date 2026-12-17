import { PrismaClient } from '@prisma/client';
import { PrismaNeonHTTP } from '@prisma/adapter-neon';
import { neonConfig } from '@neondatabase/serverless';

neonConfig.fetchFunction = async (url: RequestInfo | URL, init?: RequestInit) => {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await fetch(url, init);
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }
  return fetch(url, init);
};

// Nettoie les guillemets éventuels ajoutés lors de l'import .env sur Vercel
const rawUrl = process.env.DATABASE_URL || '';
const connectionString = rawUrl.replace(/^["']|["']$/g, '').trim();

const adapter = new PrismaNeonHTTP(connectionString, {});

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
