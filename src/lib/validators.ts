import { z } from 'zod';

export const urlSchema = z.string()
  .url({ message: 'URL invalide' })
  .refine(url => !url.startsWith('javascript:'), { message: 'URL javascript interdite' })
  .refine(url => !url.startsWith('data:'), { message: 'URL data: interdite' })
  .optional().nullable();

export const imagePathOrUrlSchema = z.string()
  .refine(
    (val) => val.startsWith('/') || /^https?:\/\//i.test(val),
    { message: 'Chemin local (/image.png) ou URL http(s) invalide' }
  )
  .optional()
  .nullable();  

export const projectSchema = z.object({
  id: z.string().optional(),
  titleFr: z.string().min(1).max(120),
  subtitleFr: z.string().min(1).max(200),
  descriptionFr: z.string().min(10).max(5000),
  titleEn: z.string().max(120).optional().nullable(),
  subtitleEn: z.string().max(200).optional().nullable(),
  year: z.string().regex(/^\d{4}$/),
  status: z.enum(['completed', 'in-progress']).optional().default('completed'),
  githubUrl: urlSchema,
  demoUrl: urlSchema,
  imageUrl: imagePathOrUrlSchema,
  stack: z.array(z.string().max(30)).max(20),
});

export const blogPostSchema = z.object({
  id: z.string().optional(),
  titleFr: z.string().min(1).max(150),
  excerptFr: z.string().min(10).max(300),
  contentFr: z.string().min(50).max(50000),
  titleEn: z.string().max(150).optional().nullable(),
  excerptEn: z.string().max(300).optional().nullable(),
  contentEn: z.string().max(50000).optional().nullable(),
  tags: z.array(z.string().max(30)).max(15),
});

export const certificationSchema = z.object({
  id: z.string().optional(),
  titleFr: z.string().min(1).max(120),
  titleEn: z.string().max(120).optional().nullable(),
  issuer: z.string().min(1).max(100),
  year: z.string().regex(/^\d{4}$/),
  verifyUrl: urlSchema,
});

export const contactSchema = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email(),
  subject: z.string().min(1).max(120),
  message: z.string().min(10).max(5000),
  ip: z.string().optional(),
  timestamp: z.string().optional(),
});

export const skillSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1).max(50),
  categoryId: z.string().cuid(),
});

export const deleteSchema = z.object({
  id: z.string().cuid({ message: 'ID invalide' }),
});