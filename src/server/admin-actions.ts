'use server';

import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { createAdminSession, destroyAdminSession, getAdminSession } from '@/lib/auth';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function loginAdminAction(prevState: { error?: string } | null, formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { error: 'Identifiants invalides.' };
  }

  const user = await prisma.adminUser.findUnique({
    where: { email: parsed.data.email },
  });

  if (!user) {
    return { error: 'Email ou mot de passe incorrect.' };
  }

  const isValid = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!isValid) {
    return { error: 'Email ou mot de passe incorrect.' };
  }

  await createAdminSession({
    userId: user.id,
    email: user.email,
    name: user.name,
  });

  await prisma.auditLog.create({
    data: {
      action: 'LOGIN',
      entity: 'AdminUser',
      entityId: user.id,
      details: 'Connexion au tableau de bord',
      adminUserId: user.id,
    },
  });

  redirect('/admin');
}

export async function logoutAdminAction() {
  await destroyAdminSession();
  redirect('/admin/login');
}

export async function createProjectAction(formData: FormData) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const titleFr = String(formData.get('titleFr') || '').trim();
  const subtitleFr = String(formData.get('subtitleFr') || '').trim();
  const problemFr = String(formData.get('problemFr') || '').trim();
  const descriptionFr = String(formData.get('descriptionFr') || '').trim();
  const titleEn = String(formData.get('titleEn') || '').trim() || null;
  const subtitleEn = String(formData.get('subtitleEn') || '').trim() || null;
  const year = String(formData.get('year') || '2026').trim();
  const githubUrl = String(formData.get('githubUrl') || '').trim() || null;
  const stackRaw = String(formData.get('stack') || '');
  const stack = stackRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (!titleFr || !subtitleFr || !descriptionFr) return;

  const slug = titleFr
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const project = await prisma.project.create({
    data: {
      slug: `${slug}-${Date.now().toString().slice(-4)}`,
      featured: true,
      status: 'completed',
      year,
      stack,
      githubUrl,
      titleFr,
      subtitleFr,
      problemFr: problemFr || subtitleFr,
      objectivesFr: [subtitleFr],
      descriptionFr,
      titleEn,
      subtitleEn,
      problemEn: subtitleEn,
      objectivesEn: subtitleEn ? [subtitleEn] : [],
      descriptionEn: subtitleEn,
    },
  });

  await prisma.auditLog.create({
    data: {
      action: 'CREATE',
      entity: 'Project',
      entityId: project.id,
      details: `Création du projet : ${project.titleFr}`,
      adminUserId: session.userId,
    },
  });

  revalidatePath('/admin');
  revalidatePath('/fr/projets');
  revalidatePath('/en/projets');
}

export async function deleteProjectAction(formData: FormData) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const id = String(formData.get('id') || '');
  if (!id) return;

  const deleted = await prisma.project.delete({ where: { id } });

  await prisma.auditLog.create({
    data: {
      action: 'DELETE',
      entity: 'Project',
      entityId: id,
      details: `Suppression du projet : ${deleted.titleFr}`,
      adminUserId: session.userId,
    },
  });

  revalidatePath('/admin');
  revalidatePath('/fr/projets');
  revalidatePath('/en/projets');
}

export async function submitContactMessageAction(formData: FormData) {
  const name = String(formData.get('name') || '').trim();
  const email = String(formData.get('email') || '').trim();
  const subject = String(formData.get('subject') || '').trim();
  const message = String(formData.get('message') || '').trim();

  if (!name || !email || !subject || !message) {
    return { ok: false };
  }

  await prisma.contactMessage.create({
    data: { name, email, subject, message },
  });

  revalidatePath('/admin');
  return { ok: true };
}
