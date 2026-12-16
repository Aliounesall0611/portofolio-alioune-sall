'use server';

import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { createAdminSession, destroyAdminSession, getAdminSession } from '@/lib/auth';
import { Resend } from 'resend';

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

  try {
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
  } catch (error: unknown) {
    const details = error instanceof Error ? error.message : String(error);
    console.error('Erreur connexion Admin / Neon:', details);
    return {
      error: `Erreur serveur : ${details}`,
    };
  }
  
  /* catch (error) {
    console.error('Erreur connexion Admin / Neon:', error);
    return {
      error: 'Base de données momentanément inaccessible (réveil Neon). Réessayez dans 3 secondes.',
    };
  } */

 // redirect('/admin');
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

  const imageUrl = String(formData.get('imageUrl') || '').trim() || null;


  const project = await prisma.project.create({
    data: {
      slug: `${slug}-${Date.now().toString().slice(-4)}`,
      featured: true,
      status: 'completed',
      year,
      stack,
      imageUrl,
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

  // 1. Enregistrement en base de données (tolérant aux latences réseau)
  try {
    await prisma.contactMessage.create({
      data: { name, email, subject, message },
    });
  } catch (dbError) {
    console.error('Erreur temporaire base de données Neon:', dbError);
  }

  // 2. Notification directe dans votre boîte mail Gmail via Resend
  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from: 'Portfolio Alioune Sall <onboarding@resend.dev>',
        to: 'sallalioune57@gmail.com',
        replyTo: email,
        subject: `[Portfolio] ${subject} — ${name}`,
        text: `Nouveau message reçu depuis votre portfolio :\n\nNom : ${name}\nEmail : ${email}\nSujet : ${subject}\n\nMessage :\n${message}`,
      });
    } catch (mailError) {
      console.error('Erreur envoi email Resend:', mailError);
    }
  }

  revalidatePath('/admin');
  return { ok: true };
}


//Marquer les messages comme lus 
export async function markAllMessagesReadAction() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  await prisma.contactMessage.updateMany({
    where: { read: false },
    data: { read: true },
  });

  revalidatePath('/admin');
}


export async function createSkillAction(formData: FormData) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const name = String(formData.get('name') || '').trim();
  const categoryId = String(formData.get('categoryId') || '').trim();

  if (!name || !categoryId) return;

  const skill = await prisma.skill.create({
    data: { name, categoryId },
  });

  await prisma.auditLog.create({
    data: {
      action: 'CREATE',
      entity: 'Skill',
      entityId: skill.id,
      details: `Ajout compétence : ${skill.name}`,
      adminUserId: session.userId,
    },
  });

  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
  revalidatePath('/fr/competences');
  revalidatePath('/en/competences');
}

export async function deleteSkillAction(formData: FormData) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const id = String(formData.get('id') || '');
  if (!id) return;

  const deleted = await prisma.skill.delete({ where: { id } });

  await prisma.auditLog.create({
    data: {
      action: 'DELETE',
      entity: 'Skill',
      entityId: id,
      details: `Suppression compétence : ${deleted.name}`,
      adminUserId: session.userId,
    },
  });

  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
  revalidatePath('/fr/competences');
  revalidatePath('/en/competences');
}

export async function createCertificationAction(formData: FormData) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const titleFr = String(formData.get('titleFr') || '').trim();
  const titleEn = String(formData.get('titleEn') || '').trim() || null;
  const issuer = String(formData.get('issuer') || '').trim();
  const year = String(formData.get('year') || '2026').trim();
  const verifyUrl = String(formData.get('verifyUrl') || '').trim() || null;

  if (!titleFr || !issuer) return;

  const cert = await prisma.certification.create({
    data: { titleFr, titleEn, issuer, year, verifyUrl },
  });

  await prisma.auditLog.create({
    data: {
      action: 'CREATE',
      entity: 'Certification',
      entityId: cert.id,
      details: `Ajout certification : ${cert.titleFr}`,
      adminUserId: session.userId,
    },
  });

  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
  revalidatePath('/fr/competences');
  revalidatePath('/en/competences');
}

export async function deleteCertificationAction(formData: FormData) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const id = String(formData.get('id') || '');
  if (!id) return;

  const deleted = await prisma.certification.delete({ where: { id } });

  await prisma.auditLog.create({
    data: {
      action: 'DELETE',
      entity: 'Certification',
      entityId: id,
      details: `Suppression certification : ${deleted.titleFr}`,
      adminUserId: session.userId,
    },
  });

  revalidatePath('/admin');
  revalidatePath('/fr');
  revalidatePath('/en');
  revalidatePath('/fr/competences');
  revalidatePath('/en/competences');
}
