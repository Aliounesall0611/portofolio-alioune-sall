import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { PROJECTS, SKILL_CATEGORIES, EDUCATION_TIMELINE } from '../src/data/portfolio-data';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || 'sallalioune57@gmail.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Alioune0611';
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { profileImageUrl: '/profil.jpg' },
    create: {
      email: adminEmail,
      name: 'Alioune Sall',
      passwordHash,
      profileImageUrl: '/profil.jpg',
    },
  });

  for (let i = 0; i < SKILL_CATEGORIES.length; i++) {
    const cat = SKILL_CATEGORIES[i];
    await prisma.skillCategory.upsert({
      where: { slug: cat.id },
      update: { titleFr: cat.fr, titleEn: cat.en, order: i },
      create: {
        slug: cat.id,
        titleFr: cat.fr,
        titleEn: cat.en,
        order: i,
        skills: {
          create: cat.skills.map((name, idx) => ({ name, order: idx })),
        },
      },
    });
  }

  for (const proj of PROJECTS) {
    await prisma.project.upsert({
      where: { slug: proj.slug },
      update: {
        imageUrl: proj.imageUrl,
      },
      create: {
        slug: proj.slug,
        featured: proj.featured,
        status: proj.status,
        year: proj.year,
        stack: proj.stack,
        githubUrl: proj.githubUrl,
        demoUrl: proj.demoUrl,
        imageUrl: proj.imageUrl,
        titleFr: proj.fr.title,
        subtitleFr: proj.fr.subtitle,
        problemFr: proj.fr.problem,
        objectivesFr: proj.fr.objectives,
        descriptionFr: proj.fr.description,
        titleEn: proj.en.title,
        subtitleEn: proj.en.subtitle,
        problemEn: proj.en.problem,
        objectivesEn: proj.en.objectives,
        descriptionEn: proj.en.description,
      },
    });
  }

  for (let i = 0; i < EDUCATION_TIMELINE.length; i++) {
    const edu = EDUCATION_TIMELINE[i];
    await prisma.education.upsert({
      where: { slug: edu.id },
      update: {},
      create: {
        slug: edu.id,
        period: edu.period,
        status: edu.status,
        institution: edu.institution,
        order: i,
        degreeFr: edu.fr.degree,
        descriptionFr: edu.fr.description,
        degreeEn: edu.en.degree,
        descriptionEn: edu.en.description,
      },
    });
  }

  console.log('Seed terminé avec succès : Admin et données initiales enregistrés.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
