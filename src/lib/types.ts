/**
 * Shared types for the portfolio application.
 * Centralized to avoid circular dependencies and duplication.
 */

/**
 * Project types
 */
export interface Project {
  id: string;
  slug: string;
  year: string;
  status: string;
  imageUrl: string | null;
  githubUrl?: string | null;
  demoUrl?: string | null;
  stack: string[];
  titleFr: string;
  subtitleFr: string;
  descriptionFr: string;
  titleEn: string | null;
  subtitleEn: string | null;
  descriptionEn: string | null;
  featured?: boolean;
  problemFr?: string | null;
  objectivesFr?: string[] | null;
  problemEn?: string | null;
  objectivesEn?: string[] | null;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Blog post types
 */
export interface BlogPost {
  id: string;
  slug: string;
  titleFr: string;
  titleEn: string | null;
  excerptFr: string;
  excerptEn: string | null;
  contentFr: string;
  contentEn: string | null;
  tags: string[];
  createdAt: Date;
  published: boolean;
  updatedAt?: Date;
}

/**
 * Skill types
 */
export interface Skill {
  id: string;
  name: string;
  categoryId?: string;
}

export interface SkillCategory {
  id: string;
  slug: string;
  titleFr: string;
  titleEn: string;
  skills: Skill[];
  order?: number;
}

/**
 * Certification types
 */
export interface Certification {
  id: string;
  titleFr: string;
  titleEn: string | null;
  issuer: string;
  year: string;
  verifyUrl: string | null;
  order?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Education types
 */
export interface Education {
  id: string;
  slug: string;
  period: string;
  status: string;
  institution: string;
  order?: number;
  degreeFr: string;
  descriptionFr: string;
  degreeEn: string | null;
  descriptionEn: string | null;
}

/**
 * Contact message types
 */
export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: Date;
}

/**
 * Admin types
 */
export interface AdminProjectItem {
  id: string;
  slug: string;
  year: string;
  status: string;
  imageUrl: string | null;
  githubUrl: string | null;
  demoUrl: string | null;
  stack: string[];
  titleFr: string;
  subtitleFr: string;
  descriptionFr: string;
  titleEn: string | null;
  subtitleEn: string | null;
}

export interface AdminCertificationItem {
  id: string;
  titleFr: string;
  titleEn: string | null;
  issuer: string;
  year: string;
  verifyUrl: string | null;
}

export interface AdminBlogItem {
  id: string;
  slug: string;
  tags: string[];
  titleFr: string;
  excerptFr: string;
  contentFr: string;
  titleEn: string | null;
  excerptEn: string | null;
  contentEn: string | null;
  createdAt: Date;
}

export interface NotificationMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  read: boolean;
  createdAt: Date;
}

export interface AuditLogItem {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  details: string | null;
  createdAt: Date;
  adminUserId: string | null;
}