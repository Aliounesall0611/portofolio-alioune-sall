export interface ProjectItem {
  slug: string;
  featured: boolean;
  status: 'completed' | 'in-progress';
  year: string;
  stack: string[];
  githubUrl?: string;
  demoUrl?: string;
  imageUrl?: string;
  fr: {
    title: string;
    subtitle: string;
    problem: string;
    objectives: string[];
    description: string;
  };
  en: {
    title: string;
    subtitle: string;
    problem: string;
    objectives: string[];
    description: string;
  };
}

export const PROJECTS: ProjectItem[] = [
  {
    slug: 'yonemako',
    featured: true,
    status: 'completed',
    year: '2025',
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'Tailwind CSS'],
    githubUrl: 'https://github.com',
    imageUrl: '/Yonemako.png',
    fr: {
      title: 'Yonemako',
      subtitle: 'Plateforme numérique de mise en relation et de gestion de services',
      problem: 'Difficulté pour les utilisateurs locaux de trouver et suivre des prestataires fiables avec traçabilité des demandes.',
      objectives: [
        'Centraliser les offres de services et la gestion des demandes',
        'Garantir une interface fluide sur mobile et ordinateur',
        'Structurer une base de données relationnelle évolutive'
      ],
      description: 'Conception et développement d’une application web full-stack orientée performance, avec gestion des rôles, suivi des requêtes et architecture modulaire.'
    },
    en: {
      title: 'Yonemako',
      subtitle: 'Digital matchmaking and service management platform',
      problem: 'Difficulty for local users to find and track reliable service providers with request traceability.',
      objectives: [
        'Centralize service listings and request workflows',
        'Ensure a seamless interface across mobile and desktop',
        'Design a scalable relational database schema'
      ],
      description: 'Design and development of a performance-oriented full-stack web application featuring role management, request tracking, and modular architecture.'
    }
  },
  {
    slug: 'alerte-ambulance',
    featured: true,
    status: 'completed',
    year: '2025',
    stack: ['React', 'Node.js', 'Express', 'MySQL', 'API Cartographie'],
    githubUrl: 'https://github.com',
    imageUrl: '/Ambulance.png',
    fr: {
      title: 'Alerte Ambulance',
      subtitle: 'Système d’alerte et de coordination des urgences médicales',
      problem: 'Délais de transmission d’informations critiques et manque de géolocalisation rapide lors d’urgences médicales.',
      objectives: [
        'Réduire le temps de signalement d’une urgence',
        'Faciliter l’orientation des équipes d’intervention',
        'Assurer la disponibilité et la simplicité d’usage en situation critique'
      ],
      description: 'Application dédiée au déclenchement rapide d’alertes d’urgence avec transmission de position et tableau de bord de régulation.'
    },
    en: {
      title: 'Alerte Ambulance',
      subtitle: 'Medical emergency alert and coordination system',
      problem: 'Delays in transmitting critical information and lack of rapid geolocation during medical emergencies.',
      objectives: [
        'Reduce emergency reporting response times',
        'Streamline dispatch orientation for response teams',
        'Ensure high availability and ease of use in critical situations'
      ],
      description: 'Application dedicated to rapid emergency alerting with location transmission and a dispatch coordination dashboard.'
    }
  },
  {
    slug: 'kay-niam-food',
    featured: true,
    status: 'completed',
    year: '2024',
    stack: ['Laravel', 'PHP', 'MySQL', 'JavaScript', 'Bootstrap'],
    githubUrl: 'https://github.com',
    imageUrl: '/Kay-Niam-Food.png',
    fr: {
      title: 'Kay Niam Food',
      subtitle: 'Application de commande et gestion de restauration',
      problem: 'Gestion manuelle des commandes et manque de visibilité sur les menus disponibles en temps réel.',
      objectives: [
        'Automatiser la prise de commande en ligne',
        'Offrir un espace d’administration pour la gestion des plats et commandes',
        'Optimiser le parcours client de la sélection à la validation'
      ],
      description: 'Solution complète de restauration en ligne intégrant catalogue dynamique, panier interactif et suivi administratif des commandes.'
    },
    en: {
      title: 'Kay Niam Food',
      subtitle: 'Food ordering and restaurant management application',
      problem: 'Manual order handling and lack of real-time visibility into available menus.',
      objectives: [
        'Automate online order placement',
        'Provide an admin panel to manage dishes and orders',
        'Optimize the customer journey from selection to checkout'
      ],
      description: 'End-to-end online food ordering solution featuring a dynamic catalog, interactive cart, and administrative order tracking.'
    }
  }
];

export const SKILL_CATEGORIES = [
  {
    id: 'development',
    fr: 'Développement Web & Logiciel',
    en: 'Web & Software Development',
    skills: ['TypeScript', 'JavaScript (ES6+)', 'React', 'Next.js', 'Node.js', 'PHP / Laravel', 'Java', 'HTML5 / CSS3', 'Tailwind CSS']
  },
  {
    id: 'databases',
    fr: 'Bases de Données & Modélisation',
    en: 'Databases & Modeling',
    skills: ['PostgreSQL', 'MySQL', 'Oracle Database', 'Prisma ORM', 'Merise', 'UML', 'SQL / PL-SQL']
  },
  {
    id: 'systems',
    fr: 'Systèmes, Réseaux & Virtualisation',
    en: 'Systems, Networks & Virtualization',
    skills: ['Linux (Ubuntu Server)', 'Administration Système', 'Nginx', 'VirtualBox', 'Architecture Cloud (AWS)', 'Git / GitHub']
  },
  {
    id: 'data-algo',
    fr: 'Algorithmique, Data & IA',
    en: 'Algorithms, Data & AI',
    skills: ['Python', 'Structures de données', 'Complexité algorithmique', 'Recherche opérationnelle', 'Fondamentaux Machine Learning']
  }
];

export const EDUCATION_TIMELINE = [
  {
    id: 'm1-si',
    period: '2026 — En cours',
    status: 'in-progress' as const,
    institution: 'Université Alioune Diop de Bambey (UADB)',
    fr: {
      degree: 'Master 1 — Systèmes d’Information (SI)',
      description: 'Approfondissement en architecture des systèmes d’information, ingénierie logicielle avancée, bases de données distribuées et administration des infrastructures.'
    },
    en: {
      degree: 'Master 1 — Information Systems (IS)',
      description: 'Advanced studies in information systems architecture, software engineering, distributed databases, and infrastructure administration.'
    }
  },
  {
    id: 'licence-d2a',
    period: '2026 — Validée',
    status: 'completed' as const,
    institution: 'Université Alioune Diop de Bambey (UADB)',
    fr: {
      degree: 'Licence — Développement et Administration d’Applications',
      description: 'Formation complète en génie logiciel, développement web full-stack, bases de données relationnelles, réseaux et gestion de projets informatiques.'
    },
    en: {
      degree: 'Bachelor’s Degree — Application Development & Administration',
      description: 'Comprehensive training in software engineering, full-stack web development, relational databases, networking, and IT project management.'
    }
  }
];
