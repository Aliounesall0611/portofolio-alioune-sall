export type CVVariant = 'fullstack' | 'si-data' | 'systems';

export interface CVContent {
  name: string;
  location: string;
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  titles: Record<CVVariant, { fr: string; en: string }>;
  summaries: Record<CVVariant, { fr: string; en: string }>;
  languages: { fr: string[]; en: string[] };
  certifications: { fr: string[]; en: string[] };
}

export const CV_PROFILE: CVContent = {
  name: 'Alioune Sall',
  location: 'Bambey, Diourbel, Sénégal',
  email: 'sallalioune57@gmail.com',
  phone: '+221 77 070 38 17',
  github: 'https://github.com',
  linkedin: 'https://linkedin.com',
  titles: {
    fullstack: {
      fr: 'Ingénieur Logiciel & Développeur Full-Stack',
      en: 'Software Engineer & Full-Stack Developer',
    },
    'si-data': {
      fr: 'Analyste Systèmes d’Information & Ingénieur Data',
      en: 'Information Systems Analyst & Data Engineer',
    },
    systems: {
      fr: 'Administrateur Systèmes, Réseaux & Cloud',
      en: 'Systems, Network & Cloud Administrator',
    },
  },
  summaries: {
    fullstack: {
      fr: 'Titulaire d’une Licence en Développement et Administration d’Applications (UADB) et étudiant en Master 1 Systèmes d’Information. Spécialisé dans la conception d’applications web modernes, performantes et sécurisées avec Next.js, TypeScript et PostgreSQL.',
      en: 'Holding a Bachelor’s degree in Application Development and Administration (UADB) and currently pursuing a Master 1 in Information Systems. Specialized in building modern, high-performance, and secure web applications with Next.js, TypeScript, and PostgreSQL.',
    },
    'si-data': {
      fr: 'Étudiant en Master 1 Systèmes d’Information (UADB), doté d’une solide maîtrise en modélisation de données (UML, Merise), bases de données relationnelles (PostgreSQL, Oracle) et ingénierie logicielle.',
      en: 'Master 1 Information Systems student (UADB) with strong expertise in data modeling (UML, Merise), relational databases (PostgreSQL, Oracle), and software engineering.',
    },
    systems: {
      fr: 'Diplômé en Développement et Administration d’Applications et étudiant en Master 1 Systèmes d’Information. Compétent en administration Linux (Ubuntu Server), virtualisation, réseaux et déploiement d’architectures Cloud.',
      en: 'Graduate in Application Development and Administration and Master 1 Information Systems student. Skilled in Linux administration (Ubuntu Server), virtualization, networking, and Cloud architecture deployment.',
    },
  },
  languages: {
    fr: ['Français — Courant / Académique', 'Anglais — Technique & Professionnel', 'Wolof — Langue maternelle'],
    en: ['French — Fluent / Academic', 'English — Technical & Professional', 'Wolof — Native'],
  },
  certifications: {
    fr: ['Formation Administration Linux & Virtualisation', 'Conception & Administration Bases de Données'],
    en: ['Linux Administration & Virtualization Training', 'Database Design & Administration'],
  },
};
