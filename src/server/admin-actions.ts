'use server';

import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { Resend } from 'resend';
import { prisma } from '@/lib/prisma';
import { createAdminSession, destroyAdminSession, getAdminSession } from '@/lib/auth';
import { projectSchema, blogPostSchema, certificationSchema, contactSchema, skillSchema, urlSchema, deleteSchema } from '@/lib/validators';
import { getPublishedBlogPostsPaginated, getPublishedProjectsPaginated } from '@/lib/data-access-paginated';
import { sanitizeHtml, sanitizeText } from '@/lib/sanitize';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');
  return session;
}

async function logAudit(action: string, entity: string, entityId: string, details: string, userId: string) {
  await prisma.auditLog.create({
    data: {
      action,
      entity,
      entityId,
      details,
      ...(userId !== 'fallback-admin' ? { adminUserId: userId } : {}),
    },
  });
}

async function logSecurityEvent(
  event: 'VALIDATION_FAILED' | 'RATE_LIMITED' | 'BOT_DETECTED' | 'SUSPICIOUS_UA' | 'TIMESTAMP_VIOLATION' | 'HONEYPOT_TRIGGERED',
  details: Record<string, unknown>,
  ip: string,
  userAgent: string
) {
  await prisma.auditLog.create({
    data: {
      action: 'SECURITY_EVENT',
      entity: 'ContactForm',
      entityId: event,
      details: JSON.stringify({ event, ...details, ip, userAgent }),
    },
  });
}

function toSlug(text: string) {
  const base = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${base}-${Date.now().toString().slice(-4)}`;
}

function parseList(raw: FormDataEntryValue | null) {
  return String(raw || '').split(',').map((s) => s.trim()).filter(Boolean);
}

/* ==================== AUTHENTIFICATION ==================== */

export async function loginAdminAction(prevState: { error?: string } | null, formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) return { error: 'Identifiants invalides.' };

  // Rate limiting: max 5 attempts per 15 minutes per IP
  const headersList = await import('next/headers').then(m => m.headers());
  const clientIp = headersList.get('x-forwarded-for')?.split(',')[0]?.trim() 
    || headersList.get('x-real-ip') 
    || 'unknown';
  const recentAttempts = await prisma.loginAttempt.count({
    where: {
      ip: clientIp,
      createdAt: { gte: new Date(Date.now() - 15 * 60 * 1000) },
    },
  });
  if (recentAttempts >= 5) {
    return { error: 'Trop de tentatives. Réessayez dans 15 minutes.' };
  }

  const user = await prisma.adminUser.findUnique({ where: { email: parsed.data.email } });
  const isValid = Boolean(user && await bcrypt.compare(parsed.data.password, user.passwordHash));

  // Log attempt (success or failure)
  await prisma.loginAttempt.create({
    data: { ip: clientIp, email: parsed.data.email, success: isValid },
  });

  if (!isValid || !user) {
    return { error: 'Email ou mot de passe incorrect.' };
  }

  await createAdminSession({ userId: user.id, email: user.email, name: user.name });
  await logAudit('LOGIN', 'AdminUser', user.id, 'Connexion au tableau de bord', user.id);
  redirect('/admin');
}

export async function logoutAdminAction() {
  await destroyAdminSession();
  redirect('/admin/login');
}

/* ==================== PROJETS ==================== */

export async function createProjectAction(formData: FormData) {
  const session = await requireAdmin();
  
  const parsed = projectSchema.safeParse({
    titleFr: formData.get('titleFr'),
    subtitleFr: formData.get('subtitleFr'),
    descriptionFr: formData.get('descriptionFr'),
    titleEn: formData.get('titleEn') || null,
    subtitleEn: formData.get('subtitleEn') || null,
    year: formData.get('year') || '2026',
    githubUrl: formData.get('githubUrl') || null,
    demoUrl: formData.get('demoUrl') || null,
    imageUrl: formData.get('imageUrl') || null,
    stack: parseList(formData.get('stack')),
  });
  
  if (!parsed.success) return;

  const project = await prisma.project.create({
    data: {
      slug: toSlug(parsed.data.titleFr),
      featured: true,
      status: 'completed',
      year: parsed.data.year,
      imageUrl: parsed.data.imageUrl,
      stack: parsed.data.stack,
      githubUrl: parsed.data.githubUrl,
      demoUrl: parsed.data.demoUrl,
      titleFr: parsed.data.titleFr,
      subtitleFr: parsed.data.subtitleFr,
      problemFr: parsed.data.subtitleFr,
      objectivesFr: [parsed.data.subtitleFr],
      descriptionFr: parsed.data.descriptionFr,
      titleEn: parsed.data.titleEn,
      subtitleEn: parsed.data.subtitleEn,
      problemEn: parsed.data.subtitleEn,
      objectivesEn: parsed.data.subtitleEn ? [parsed.data.subtitleEn] : [],
      descriptionEn: parsed.data.subtitleEn,
    },
  });

  await logAudit('CREATE', 'Project', project.id, `Création projet : ${project.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
  revalidatePath('/fr/projets');
  revalidatePath('/en/projets');
}

export async function updateProjectAction(formData: FormData) {
  const session = await requireAdmin();
  
  const parsed = projectSchema.safeParse({
    id: formData.get('id'),
    titleFr: formData.get('titleFr'),
    subtitleFr: formData.get('subtitleFr'),
    descriptionFr: formData.get('descriptionFr'),
    titleEn: formData.get('titleEn') || null,
    subtitleEn: formData.get('subtitleEn') || null,
    year: formData.get('year') || '2026',
    status: formData.get('status') || 'completed',
    githubUrl: formData.get('githubUrl') || null,
    demoUrl: formData.get('demoUrl') || null,
    imageUrl: formData.get('imageUrl') || null,
    stack: parseList(formData.get('stack')),
  });
  
  if (!parsed.success) return;

  const updated = await prisma.project.update({
    where: { id: parsed.data.id },
    data: { 
      titleFr: parsed.data.titleFr, 
      subtitleFr: parsed.data.subtitleFr, 
      descriptionFr: parsed.data.descriptionFr, 
      titleEn: parsed.data.titleEn, 
      subtitleEn: parsed.data.subtitleEn, 
      year: parsed.data.year, 
      status: parsed.data.status, 
      githubUrl: parsed.data.githubUrl, 
      demoUrl: parsed.data.demoUrl, 
      imageUrl: parsed.data.imageUrl, 
      stack: parsed.data.stack 
    },
  });

  await logAudit('UPDATE', 'Project', parsed.data.id!, `Modification projet : ${updated.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
  revalidatePath('/fr/projets');
  revalidatePath('/en/projets');
}

export async function deleteProjectAction(formData: FormData) {
  const session = await requireAdmin();

  const parsed = deleteSchema.safeParse({ id: formData.get('id') });
  if (!parsed.success) return;

  const deleted = await prisma.project.delete({ where: { id: parsed.data.id } });
  await logAudit('DELETE', 'Project', parsed.data.id, `Suppression projet : ${deleted.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
  revalidatePath('/fr/projets');
  revalidatePath('/en/projets');
}

/* ==================== COMPÉTENCES ==================== */

export async function createSkillAction(formData: FormData) {
  const session = await requireAdmin();
  
  const parsed = skillSchema.safeParse({
    name: formData.get('name'),
    categoryId: formData.get('categoryId'),
  });
  
  if (!parsed.success) return;

  const skill = await prisma.skill.create({ data: { name: parsed.data.name, categoryId: parsed.data.categoryId } });
  await logAudit('CREATE', 'Skill', skill.id, `Ajout compétence : ${skill.name}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
}

export async function deleteSkillAction(formData: FormData) {
  const session = await requireAdmin();

  const parsed = deleteSchema.safeParse({ id: formData.get('id') });
  if (!parsed.success) return;

  const deleted = await prisma.skill.delete({ where: { id: parsed.data.id } });
  await logAudit('DELETE', 'Skill', parsed.data.id, `Suppression compétence : ${deleted.name}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
}

/* ==================== CERTIFICATIONS ==================== */

export async function createCertificationAction(formData: FormData) {
  const session = await requireAdmin();
  
  const parsed = certificationSchema.safeParse({
    titleFr: formData.get('titleFr'),
    titleEn: formData.get('titleEn') || null,
    issuer: formData.get('issuer'),
    year: formData.get('year') || '2026',
    verifyUrl: formData.get('verifyUrl') || null,
  });
  
  if (!parsed.success) return;

  const cert = await prisma.certification.create({ data: { 
    titleFr: parsed.data.titleFr, 
    titleEn: parsed.data.titleEn, 
    issuer: parsed.data.issuer, 
    year: parsed.data.year, 
    verifyUrl: parsed.data.verifyUrl 
  }});
  await logAudit('CREATE', 'Certification', cert.id, `Ajout certification : ${cert.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
}

export async function updateCertificationAction(formData: FormData) {
  const session = await requireAdmin();
  
  const parsed = certificationSchema.extend({ id: z.string() }).safeParse({
    id: formData.get('id'),
    titleFr: formData.get('titleFr'),
    titleEn: formData.get('titleEn') || null,
    issuer: formData.get('issuer'),
    year: formData.get('year') || '2026',
    verifyUrl: formData.get('verifyUrl') || null,
  });
  
  if (!parsed.success) return;

  const updated = await prisma.certification.update({
    where: { id: parsed.data.id },
    data: { 
      titleFr: parsed.data.titleFr, 
      titleEn: parsed.data.titleEn, 
      issuer: parsed.data.issuer, 
      year: parsed.data.year, 
      verifyUrl: parsed.data.verifyUrl 
    },
  });
  await logAudit('UPDATE', 'Certification', parsed.data.id, `Modification certification : ${updated.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
}

export async function deleteCertificationAction(formData: FormData) {
  const session = await requireAdmin();

  const parsed = deleteSchema.safeParse({ id: formData.get('id') });
  if (!parsed.success) return;

  const deleted = await prisma.certification.delete({ where: { id: parsed.data.id } });
  await logAudit('DELETE', 'Certification', parsed.data.id, `Suppression certification : ${deleted.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
}

/* ==================== BLOG & CONTACT ==================== */

export async function createBlogPostAction(formData: FormData) {
  const session = await requireAdmin();
  
  const parsed = blogPostSchema.safeParse({
    titleFr: formData.get('titleFr'),
    excerptFr: formData.get('excerptFr'),
    contentFr: formData.get('contentFr'),
    titleEn: formData.get('titleEn') || null,
    excerptEn: formData.get('excerptEn') || null,
    contentEn: formData.get('contentEn') || null,
    tags: parseList(formData.get('tags')),
  });
  
  if (!parsed.success) return;

  // Sanitization contenu HTML
  const safeContentFr = sanitizeHtml(parsed.data.contentFr);
  const safeContentEn = parsed.data.contentEn ? sanitizeHtml(parsed.data.contentEn) : null;

  const post = await prisma.blogPost.create({
    data: {
      slug: toSlug(parsed.data.titleFr),
      published: true,
      tags: parsed.data.tags,
      titleFr: parsed.data.titleFr,
      excerptFr: parsed.data.excerptFr,
      contentFr: safeContentFr,
      titleEn: parsed.data.titleEn,
      excerptEn: parsed.data.excerptEn,
      contentEn: parsed.data.contentEn ? sanitizeHtml(parsed.data.contentEn) : null,
    },
  });
  await logAudit('CREATE', 'BlogPost', post.id, `Publication article : ${post.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr/blog');
  revalidatePath('/en/blog');
}

export async function updateBlogPostAction(formData: FormData) {
  const session = await requireAdmin();
  
  const parsed = blogPostSchema.extend({ id: z.string() }).safeParse({
    id: formData.get('id'),
    titleFr: formData.get('titleFr'),
    excerptFr: formData.get('excerptFr'),
    contentFr: formData.get('contentFr'),
    titleEn: formData.get('titleEn') || null,
    excerptEn: formData.get('excerptEn') || null,
    contentEn: formData.get('contentEn') || null,
    tags: parseList(formData.get('tags')),
  });
  
  if (!parsed.success) return;

  const safeContentFr = sanitizeHtml(parsed.data.contentFr);
  const safeContentEn = parsed.data.contentEn ? sanitizeHtml(parsed.data.contentEn) : null;

  const updated = await prisma.blogPost.update({
    where: { id: parsed.data.id },
    data: { 
      titleFr: parsed.data.titleFr, 
      excerptFr: parsed.data.excerptFr, 
      contentFr: safeContentFr, 
      titleEn: parsed.data.titleEn, 
      excerptEn: parsed.data.excerptEn, 
      contentEn: safeContentEn, 
      tags: parsed.data.tags 
    },
  });
  await logAudit('UPDATE', 'BlogPost', parsed.data.id, `Modification article : ${updated.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr/blog');
  revalidatePath('/en/blog');
}

export async function deleteBlogPostAction(formData: FormData) {
  const session = await requireAdmin();

  const parsed = deleteSchema.safeParse({ id: formData.get('id') });
  if (!parsed.success) return;

  const deleted = await prisma.blogPost.delete({ where: { id: parsed.data.id } });
  await logAudit('DELETE', 'BlogPost', parsed.data.id, `Suppression article : ${deleted.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr/blog');
  revalidatePath('/en/blog');
}

export async function submitContactMessageAction(formData: FormData) {
  const headersList = await import('next/headers').then(m => m.headers());
  const clientIp = headersList.get('x-forwarded-for')?.split(',')[0]?.trim() 
    || headersList.get('x-real-ip') 
    || 'unknown';
  const userAgent = headersList.get('user-agent') || '';

  // Honeypot invisible
  if (formData.get('website')) {
    await logSecurityEvent('HONEYPOT_TRIGGERED', { field: 'website' }, clientIp, userAgent);
    return { ok: true };
  }

  // User-Agent validation (basique : rejette curl, python, bots évidents)
  const isBotUA = /^(curl|wget|python|go-http|java|php|node|axios|fetch|bot|crawler|spider|scraper)/i.test(userAgent);
  if (isBotUA && !/mozilla|webkit|chrome|safari|firefox|edge/i.test(userAgent)) {
    await logSecurityEvent('SUSPICIOUS_UA', { userAgent }, clientIp, userAgent);
    return { error: 'User-Agent non autorisé' };
  }

  // Rate-limit IP (5 req/heure)
  const recent = await prisma.contactMessage.count({
    where: { ip: clientIp, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
  });
  if (recent >= 5) {
    await logSecurityEvent('RATE_LIMITED', { limit: 5, window: '1h', current: recent }, clientIp, userAgent);
    return { error: 'Trop de messages. Réessayez dans 1 heure.' };
  }

  // Timestamp anti-bot : soumission < 3s = suspect
  const timestampStr = String(formData.get('timestamp') || '').trim();
  const timestamp = timestampStr ? parseInt(timestampStr, 10) : 0;
  const now = Date.now();
  if (timestamp && now - timestamp < 3000) {
    await logSecurityEvent('TIMESTAMP_VIOLATION', { elapsedMs: now - timestamp, threshold: 3000 }, clientIp, userAgent);
    return { error: 'Soumission trop rapide. Veuillez patienter.' };
  }

  const parsed = contactSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    subject: formData.get('subject'),
    message: formData.get('message'),
    ip: clientIp,
    timestamp: timestampStr || undefined,
  });
  
  if (!parsed.success) {
    await logSecurityEvent('VALIDATION_FAILED', { errors: parsed.error.flatten().fieldErrors }, clientIp, userAgent);
    return { error: 'Données invalides' };
  }

  // Sanitization
  const safeMessage = sanitizeText(parsed.data.message);
  const safeSubject = sanitizeText(parsed.data.subject);

  await prisma.contactMessage.create({ 
    data: { 
      ...parsed.data, 
      message: safeMessage, 
      subject: safeSubject,
    } 
  });

  // Rate-limit Resend (max 3/jour)
  const todayEmails = await prisma.contactMessage.count({
    where: { createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
  });
  if (todayEmails < 3 && process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from: 'Portfolio Alioune Sall <onboarding@resend.dev>',
        to: 'sallalioune57@gmail.com',
        replyTo: parsed.data.email,
        subject: `[Portfolio] ${sanitizeText(parsed.data.subject)} — ${sanitizeText(parsed.data.name)}`,
        text: `Nom : ${sanitizeText(parsed.data.name)}\nEmail : ${parsed.data.email}\nSujet : ${sanitizeText(parsed.data.subject)}\n\n${sanitizeText(parsed.data.message)}`,
      });
    } catch (e) {
      console.error('Resend error:', e);
    }
  }

  revalidatePath('/admin');
  return { ok: true };
}

export async function markAllMessagesReadAction() {
  await requireAdmin();
  await prisma.contactMessage.updateMany({ where: { read: false }, data: { read: true } });
  revalidatePath('/admin');
}

export async function loadMoreBlogPostsAction(cursor: string) {
  const posts = await getPublishedBlogPostsPaginated(cursor, 10);
  const hasMore = posts.length > 10;
  const items = hasMore ? posts.slice(0, 10) : posts;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  return { items, nextCursor, hasMore };
}

export async function loadMoreProjectsAction(cursor: string) {
  const projects = await getPublishedProjectsPaginated(cursor, 10);
  const hasMore = projects.length > 10;
  const items = hasMore ? projects.slice(0, 10) : projects;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  return { items, nextCursor, hasMore };
}