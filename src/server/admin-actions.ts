'use server';

import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { Resend } from 'resend';
import { prisma } from '@/lib/prisma';
import { createAdminSession, destroyAdminSession, getAdminSession } from '@/lib/auth';
import { getPublishedBlogPostsPaginated, getPublishedProjectsPaginated } from '@/lib/data-access-paginated';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

import { headers } from 'next/headers';

async function getLocaleFromHeaders(): Promise<string> {
  const headersList = await headers();
  const cookieHeader = headersList.get('cookie') || '';
  const localeCookie = cookieHeader
    .split(';')
    .map((c: string) => c.trim())
    .find((c: string) => c.startsWith('NEXT_LOCALE='))
    ?.split('=')[1];
  return localeCookie || 'fr';
}

async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) {
    const locale = await getLocaleFromHeaders();
    redirect(`/${locale}/admin/login`);
  }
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

  const locale = (formData.get('locale') as string) || 'fr';
  const envEmail = process.env.ADMIN_EMAIL || 'sallalioune57@gmail.com';
  const envPassword = process.env.ADMIN_PASSWORD;

  try {
    const user = await prisma.adminUser.findUnique({ where: { email: parsed.data.email } });
    if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      return { error: 'Email ou mot de passe incorrect.' };
    }
    await createAdminSession({ userId: user.id, email: user.email, name: user.name });
    await logAudit('LOGIN', 'AdminUser', user.id, 'Connexion au tableau de bord', user.id);
  } catch (error) {
    if (envPassword && parsed.data.email === envEmail && parsed.data.password === envPassword) {
      await createAdminSession({ userId: 'fallback-admin', email: envEmail, name: 'Alioune Sall' });
    } else {
      return { error: `Connexion base impossible : ${error instanceof Error ? error.message : 'Erreur réseau'}` };
    }
  }
  redirect(`/${locale}/admin`);
}

export async function logoutAdminAction() {
  await destroyAdminSession();
  const locale = await getLocaleFromHeaders();
  redirect(`/${locale}/admin/login`);
}

/* ==================== PROJETS ==================== */

export async function createProjectAction(formData: FormData) {
  const session = await requireAdmin();
  const titleFr = String(formData.get('titleFr') || '').trim();
  const subtitleFr = String(formData.get('subtitleFr') || '').trim();
  const descriptionFr = String(formData.get('descriptionFr') || '').trim();
  const titleEn = String(formData.get('titleEn') || '').trim() || null;
  const subtitleEn = String(formData.get('subtitleEn') || '').trim() || null;
  const year = String(formData.get('year') || '2026').trim();
  const githubUrl = String(formData.get('githubUrl') || '').trim() || null;
  const demoUrl = String(formData.get('demoUrl') || '').trim() || null;
  const imageUrl = String(formData.get('imageUrl') || '').trim() || null;
  const stack = parseList(formData.get('stack'));

  if (!titleFr || !subtitleFr || !descriptionFr) return;

  const project = await prisma.project.create({
    data: {
      slug: toSlug(titleFr),
      featured: true,
      status: 'completed',
      year,
      imageUrl,
      stack,
      githubUrl,
      demoUrl,
      titleFr,
      subtitleFr,
      problemFr: subtitleFr,
      objectivesFr: [subtitleFr],
      descriptionFr,
      titleEn,
      subtitleEn,
      problemEn: subtitleEn,
      objectivesEn: subtitleEn ? [subtitleEn] : [],
      descriptionEn: subtitleEn,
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
  const id = String(formData.get('id') || '').trim();
  const titleFr = String(formData.get('titleFr') || '').trim();
  const subtitleFr = String(formData.get('subtitleFr') || '').trim();
  const descriptionFr = String(formData.get('descriptionFr') || '').trim();
  const titleEn = String(formData.get('titleEn') || '').trim() || null;
  const subtitleEn = String(formData.get('subtitleEn') || '').trim() || null;
  const year = String(formData.get('year') || '2026').trim();
  const status = String(formData.get('status') || 'completed').trim();
  const githubUrl = String(formData.get('githubUrl') || '').trim() || null;
  const demoUrl = String(formData.get('demoUrl') || '').trim() || null;
  const imageUrl = String(formData.get('imageUrl') || '').trim() || null;
  const stack = parseList(formData.get('stack'));

  if (!id || !titleFr || !subtitleFr || !descriptionFr) return;

  const updated = await prisma.project.update({
    where: { id },
    data: { titleFr, subtitleFr, descriptionFr, titleEn, subtitleEn, year, status, githubUrl, demoUrl, imageUrl, stack },
  });

  await logAudit('UPDATE', 'Project', id, `Modification projet : ${updated.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
  revalidatePath('/fr/projets');
  revalidatePath('/en/projets');
}

export async function deleteProjectAction(formData: FormData) {
  const session = await requireAdmin();
  const id = String(formData.get('id') || '').trim();
  if (!id) return;

  const deleted = await prisma.project.delete({ where: { id } });
  await logAudit('DELETE', 'Project', id, `Suppression projet : ${deleted.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
  revalidatePath('/fr/projets');
  revalidatePath('/en/projets');
}

/* ==================== COMPÉTENCES ==================== */

export async function createSkillAction(formData: FormData) {
  const session = await requireAdmin();
  const name = String(formData.get('name') || '').trim();
  const categoryId = String(formData.get('categoryId') || '').trim();
  if (!name || !categoryId) return;

  const skill = await prisma.skill.create({ data: { name, categoryId } });
  await logAudit('CREATE', 'Skill', skill.id, `Ajout compétence : ${skill.name}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
}

export async function deleteSkillAction(formData: FormData) {
  const session = await requireAdmin();
  const id = String(formData.get('id') || '').trim();
  if (!id) return;

  const deleted = await prisma.skill.delete({ where: { id } });
  await logAudit('DELETE', 'Skill', id, `Suppression compétence : ${deleted.name}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
}

/* ==================== CERTIFICATIONS ==================== */

export async function createCertificationAction(formData: FormData) {
  const session = await requireAdmin();
  const titleFr = String(formData.get('titleFr') || '').trim();
  const titleEn = String(formData.get('titleEn') || '').trim() || null;
  const issuer = String(formData.get('issuer') || '').trim();
  const year = String(formData.get('year') || '2026').trim();
  const verifyUrl = String(formData.get('verifyUrl') || '').trim() || null;
  if (!titleFr || !issuer) return;

  const cert = await prisma.certification.create({ data: { titleFr, titleEn, issuer, year, verifyUrl } });
  await logAudit('CREATE', 'Certification', cert.id, `Ajout certification : ${cert.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
}

export async function updateCertificationAction(formData: FormData) {
  const session = await requireAdmin();
  const id = String(formData.get('id') || '').trim();
  const titleFr = String(formData.get('titleFr') || '').trim();
  const titleEn = String(formData.get('titleEn') || '').trim() || null;
  const issuer = String(formData.get('issuer') || '').trim();
  const year = String(formData.get('year') || '2026').trim();
  const verifyUrl = String(formData.get('verifyUrl') || '').trim() || null;
  if (!id || !titleFr || !issuer) return;

  const updated = await prisma.certification.update({
    where: { id },
    data: { titleFr, titleEn, issuer, year, verifyUrl },
  });
  await logAudit('UPDATE', 'Certification', id, `Modification certification : ${updated.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
}

export async function deleteCertificationAction(formData: FormData) {
  const session = await requireAdmin();
  const id = String(formData.get('id') || '').trim();
  if (!id) return;

  const deleted = await prisma.certification.delete({ where: { id } });
  await logAudit('DELETE', 'Certification', id, `Suppression certification : ${deleted.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
}

/* ==================== BLOG & CONTACT ==================== */

export async function createBlogPostAction(formData: FormData) {
  const session = await requireAdmin();
  const titleFr = String(formData.get('titleFr') || '').trim();
  const excerptFr = String(formData.get('excerptFr') || '').trim();
  const contentFr = String(formData.get('contentFr') || '').trim();
  const titleEn = String(formData.get('titleEn') || '').trim() || null;
  const excerptEn = String(formData.get('excerptEn') || '').trim() || null;
  const contentEn = String(formData.get('contentEn') || '').trim() || null;
  const tags = parseList(formData.get('tags'));
  if (!titleFr || !excerptFr || !contentFr) return;

  const post = await prisma.blogPost.create({
    data: {
      slug: toSlug(titleFr),
      published: true,
      tags,
      titleFr,
      excerptFr,
      contentFr,
      titleEn,
      excerptEn,
      contentEn,
    },
  });
  await logAudit('CREATE', 'BlogPost', post.id, `Publication article : ${post.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr/blog');
  revalidatePath('/en/blog');
}

export async function updateBlogPostAction(formData: FormData) {
  const session = await requireAdmin();
  const id = String(formData.get('id') || '').trim();
  const titleFr = String(formData.get('titleFr') || '').trim();
  const excerptFr = String(formData.get('excerptFr') || '').trim();
  const contentFr = String(formData.get('contentFr') || '').trim();
  const titleEn = String(formData.get('titleEn') || '').trim() || null;
  const excerptEn = String(formData.get('excerptEn') || '').trim() || null;
  const contentEn = String(formData.get('contentEn') || '').trim() || null;
  const tags = parseList(formData.get('tags'));
  if (!id || !titleFr || !excerptFr || !contentFr) return;

  const updated = await prisma.blogPost.update({
    where: { id },
    data: { titleFr, excerptFr, contentFr, titleEn, excerptEn, contentEn, tags },
  });
  await logAudit('UPDATE', 'BlogPost', id, `Modification article : ${updated.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr/blog');
  revalidatePath('/en/blog');
}

export async function deleteBlogPostAction(formData: FormData) {
  const session = await requireAdmin();
  const id = String(formData.get('id') || '').trim();
  if (!id) return;

  const deleted = await prisma.blogPost.delete({ where: { id } });
  await logAudit('DELETE', 'BlogPost', id, `Suppression article : ${deleted.titleFr}`, session.userId);
  revalidatePath('/admin');
  revalidatePath('/fr/blog');
  revalidatePath('/en/blog');
}

export async function submitContactMessageAction(formData: FormData) {
  const name = String(formData.get('name') || '').trim();
  const email = String(formData.get('email') || '').trim();
  const subject = String(formData.get('subject') || '').trim();
  const message = String(formData.get('message') || '').trim();
  if (!name || !email || !subject || !message) return { ok: false };

  try {
    await prisma.contactMessage.create({ data: { name, email, subject, message } });
  } catch (e) {
    console.error('DB contact error:', e);
  }

  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from: 'Portfolio Alioune Sall <onboarding@resend.dev>',
        to: 'sallalioune57@gmail.com',
        replyTo: email,
        subject: `[Portfolio] ${subject} — ${name}`,
        text: `Nom : ${name}\nEmail : ${email}\nSujet : ${subject}\n\n${message}`,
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

export async function updateProfileImageAction(formData: FormData) {
  const session = await requireAdmin();
  const imageUrl = String(formData.get('imageUrl') || '').trim();

  if (!imageUrl || !imageUrl.startsWith('/')) {
    return;
  }

  await prisma.adminUser.update({
    where: { id: session.userId },
    data: { profileImageUrl: imageUrl },
  });

  revalidatePath('/fr/a-propos');
  revalidatePath('/en/a-propos');
  revalidatePath('/admin');
}
