import { describe, it, expect, vi, beforeEach, afterEach, Mock } from 'vitest';

// Mock Next.js modules
vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
}));

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}));

vi.mock('next/headers', () => ({
  headers: vi.fn(() => ({
    get: vi.fn((key: string) => {
      if (key === 'x-forwarded-for') return '192.168.1.1';
      if (key === 'x-real-ip') return '192.168.1.1';
      if (key === 'user-agent') return 'Mozilla/5.0 (Test)';
      if (key === 'cookie') return '';
      return null;
    }),
  })),
}));

// Mock Prisma
vi.mock('@/lib/prisma', () => ({
  prisma: {
    adminUser: { findUnique: vi.fn(), create: vi.fn() },
    project: { create: vi.fn(), delete: vi.fn(), findUnique: vi.fn() },
    blogPost: { create: vi.fn(), findUnique: vi.fn() },
    contactMessage: { create: vi.fn(), count: vi.fn(), updateMany: vi.fn() },
    auditLog: { create: vi.fn() },
    loginAttempt: { count: vi.fn(), create: vi.fn() },
    certification: { create: vi.fn(), delete: vi.fn() },
    skill: { create: vi.fn(), delete: vi.fn() },
  },
}));

// Mock auth
vi.mock('@/lib/auth', () => ({
  getAdminSession: vi.fn(),
  createAdminSession: vi.fn(),
  destroyAdminSession: vi.fn(),
}));

// Mock validators
vi.mock('@/lib/validators', () => ({
  projectSchema: {
    safeParse: vi.fn((data: unknown) => {
      const d = data as Record<string, unknown>;
      if (!d.titleFr || typeof d.titleFr !== 'string' || d.titleFr.length > 120) return { success: false };
      if (!d.subtitleFr || typeof d.subtitleFr !== 'string' || d.subtitleFr.length > 200) return { success: false };
      if (!d.descriptionFr || typeof d.descriptionFr !== 'string' || d.descriptionFr.length < 10 || d.descriptionFr.length > 5000) return { success: false };
      if (d.githubUrl && typeof d.githubUrl === 'string' && (d.githubUrl.startsWith('javascript:') || d.githubUrl.startsWith('data:'))) return { success: false };
      if (d.demoUrl && typeof d.demoUrl === 'string' && (d.demoUrl.startsWith('javascript:') || d.demoUrl.startsWith('data:'))) return { success: false };
      return { success: true, data: d };
    }),
  },
  blogPostSchema: {
    safeParse: vi.fn((data: unknown) => {
      const d = data as Record<string, unknown>;
      if (!d.titleFr || typeof d.titleFr !== 'string' || d.titleFr.length > 150) return { success: false };
      if (!d.excerptFr || typeof d.excerptFr !== 'string' || d.excerptFr.length < 10 || d.excerptFr.length > 300) return { success: false };
      if (!d.contentFr || typeof d.contentFr !== 'string' || d.contentFr.length < 50 || d.contentFr.length > 50000) return { success: false };
      return { success: true, data: d };
    }),
    extend: vi.fn(() => ({
      safeParse: vi.fn((data: unknown) => ({ success: true, data })),
    })),
  },
  certificationSchema: {
    safeParse: vi.fn((data: unknown) => {
      const d = data as Record<string, unknown>;
      if (!d.titleFr || typeof d.titleFr !== 'string' || d.titleFr.length > 120) return { success: false };
      if (!d.issuer || typeof d.issuer !== 'string' || d.issuer.length > 100) return { success: false };
      if (d.verifyUrl && typeof d.verifyUrl === 'string' && (d.verifyUrl.startsWith('javascript:') || d.verifyUrl.startsWith('data:'))) return { success: false };
      return { success: true, data: d };
    }),
    extend: vi.fn(() => ({
      safeParse: vi.fn((data: unknown) => ({ success: true, data })),
    })),
  },
  contactSchema: {
    safeParse: vi.fn((data: unknown) => {
      const d = data as Record<string, unknown>;
      if (!d.name || typeof d.name !== 'string' || d.name.length > 80) {
        return { 
          success: false, 
          error: { 
            flatten: () => ({ fieldErrors: { name: ['Invalid name'] } }),
            issues: []
          } 
        };
      }
      if (!d.email || typeof d.email !== 'string' || !d.email.includes('@')) {
        return { 
          success: false, 
          error: { 
            flatten: () => ({ fieldErrors: { email: ['Invalid email'] } }),
            issues: []
          } 
        };
      }
      if (!d.subject || typeof d.subject !== 'string' || d.subject.length > 120) {
        return { 
          success: false, 
          error: { 
            flatten: () => ({ fieldErrors: { subject: ['Invalid subject'] } }),
            issues: []
          } 
        };
      }
      if (!d.message || typeof d.message !== 'string' || d.message.length < 10 || d.message.length > 5000) {
        return { 
          success: false, 
          error: { 
            flatten: () => ({ fieldErrors: { message: ['Invalid message'] } }),
            issues: []
          } 
        };
      }
      return { success: true, data: d };
    }),
  },
  skillSchema: { safeParse: vi.fn((data: unknown) => ({ success: true, data })) },
  deleteSchema: {
    safeParse: vi.fn((data: unknown) => {
      const d = data as Record<string, unknown>;
      if (!d.id || typeof d.id !== 'string') return { success: false };
      return { success: true, data: d };
    }),
  },
  urlSchema: {
    safeParse: vi.fn((url: unknown) => {
      if (!url) return { success: true, data: null };
      const u = url as string;
      if (u.startsWith('javascript:') || u.startsWith('data:')) return { success: false };
      try { new URL(u); } catch { return { success: false }; }
      return { success: true, data: u };
    }),
  },
}));

vi.mock('@/lib/sanitize', () => ({
  sanitizeHtml: vi.fn((html: string) => html),
  sanitizeText: vi.fn((text: string) => text),
}));

// Mock data-access-paginated
vi.mock('@/lib/data-access-paginated', () => ({
  getPublishedBlogPostsPaginated: vi.fn(),
  getPublishedProjectsPaginated: vi.fn(),
}));

// Mock bcrypt
vi.mock('bcryptjs', () => ({
  default: {
    hash: vi.fn().mockResolvedValue('hashed-password'),
    compare: vi.fn().mockResolvedValue(true),
  },
  hash: vi.fn().mockResolvedValue('hashed-password'),
  compare: vi.fn().mockResolvedValue(true),
}));

// Mock Resend
vi.mock('resend', () => ({
  Resend: vi.fn(() => ({
    emails: { send: vi.fn().mockResolvedValue({}) },
  })),
}));

// Import after mocks
import {
  createProjectAction,
  deleteProjectAction,
  createBlogPostAction,
  createCertificationAction,
  markAllMessagesReadAction,
  loginAdminAction,
  submitContactMessageAction,
} from '@/server/admin-actions';
import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { sanitizeHtml, sanitizeText } from '@/lib/sanitize';

describe('Security & Database Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Default successful mocks
    (prisma.adminUser.findUnique as Mock).mockResolvedValue({
      id: 'admin-1',
      email: 'admin@test.com',
      passwordHash: 'hashed-password',
      name: 'Admin User',
    });

    (bcrypt.compare as Mock).mockResolvedValue(true);

    (prisma.loginAttempt.count as Mock).mockResolvedValue(0);
    (prisma.loginAttempt.create as Mock).mockResolvedValue({});

    (prisma.auditLog.create as Mock).mockResolvedValue({});

    (getAdminSession as Mock).mockResolvedValue(null);

    (redirect as Mock).mockImplementation(() => { throw new Error('REDIRECT'); });

    (prisma.contactMessage.count as Mock).mockResolvedValue(0);
    (prisma.project.create as Mock).mockResolvedValue({ id: 'proj-1' });
    (prisma.certification.create as Mock).mockResolvedValue({ id: 'cert-1' });
    (prisma.blogPost.create as Mock).mockResolvedValue({ id: 'post-1' });
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('Admin Authentication Protection', () => {
    describe('createProjectAction', () => {
      it('should redirect to /admin/login when no session exists', async () => {
        (getAdminSession as Mock).mockResolvedValue(null);

        const formData = new FormData();
        formData.append('titleFr', 'Test Project');
        formData.append('subtitleFr', 'Test Subtitle');
        formData.append('descriptionFr', 'Test description that is long enough');
        formData.append('year', '2024');

        await expect(createProjectAction(formData)).rejects.toThrow('REDIRECT');
        expect(redirect).toHaveBeenCalledWith('/admin/login');
      });

      it('should reject when session is invalid', async () => {
        (getAdminSession as Mock).mockResolvedValue(null);

        const formData = new FormData();
        formData.append('titleFr', 'Test Project');
        formData.append('subtitleFr', 'Test Subtitle');
        formData.append('descriptionFr', 'Test description that is long enough');
        formData.append('year', '2024');

        await expect(createProjectAction(formData)).rejects.toThrow('REDIRECT');
      });
    });

    describe('deleteProjectAction', () => {
      it('should redirect to /admin/login when no session exists', async () => {
        (getAdminSession as Mock).mockResolvedValue(null);

        const formData = new FormData();
        formData.append('id', 'project-123');

        await expect(deleteProjectAction(formData)).rejects.toThrow('REDIRECT');
        expect(redirect).toHaveBeenCalledWith('/admin/login');
      });
    });

    describe('createBlogPostAction', () => {
      it('should redirect to /admin/login when no session exists', async () => {
        (getAdminSession as Mock).mockResolvedValue(null);

        const formData = new FormData();
        formData.append('titleFr', 'Test Blog Post');
        formData.append('excerptFr', 'Test excerpt');
        formData.append('contentFr', 'Test content that is long enough to pass validation');

        await expect(createBlogPostAction(formData)).rejects.toThrow('REDIRECT');
        expect(redirect).toHaveBeenCalledWith('/admin/login');
      });
    });

    describe('markAllMessagesReadAction', () => {
      it('should redirect to /admin/login when no session exists', async () => {
        (getAdminSession as Mock).mockResolvedValue(null);

        await expect(markAllMessagesReadAction()).rejects.toThrow('REDIRECT');
        expect(redirect).toHaveBeenCalledWith('/admin/login');
      });
    });
  });

  describe('Login Security', () => {
    describe('loginAdminAction', () => {
      it('should reject malformed payload', async () => {
        const formData = new FormData();
        formData.append('email', 'not-an-email');
        formData.append('password', '123');

        const result = await loginAdminAction(null, formData);

        expect(result).toEqual({ error: 'Identifiants invalides.' });
        expect(prisma.loginAttempt.create).not.toHaveBeenCalled();
      });

      it('should reject missing email', async () => {
        const formData = new FormData();
        formData.append('password', 'validpassword');

        const result = await loginAdminAction(null, formData);

        expect(result).toEqual({ error: 'Identifiants invalides.' });
      });

      it('should reject missing password', async () => {
        const formData = new FormData();
        formData.append('email', 'admin@test.com');

        const result = await loginAdminAction(null, formData);

        expect(result).toEqual({ error: 'Identifiants invalides.' });
      });

      it('should reject wrong password without revealing user existence', async () => {
        (bcrypt.compare as Mock).mockResolvedValue(false);

        const formData = new FormData();
        formData.append('email', 'admin@test.com');
        formData.append('password', 'wrongpassword');

        const result = await loginAdminAction(null, formData);

        expect(result).toEqual({ error: 'Email ou mot de passe incorrect.' });
        expect(prisma.loginAttempt.create).toHaveBeenCalledWith(
          expect.objectContaining({
            data: expect.objectContaining({ success: false }),
          })
        );
      });

      it('should reject non-existent user without revealing user existence', async () => {
        (prisma.adminUser.findUnique as Mock).mockResolvedValue(null);

        const formData = new FormData();
        formData.append('email', 'nonexistent@test.com');
        formData.append('password', 'anypassword');

        const result = await loginAdminAction(null, formData);

        expect(result).toEqual({ error: 'Email ou mot de passe incorrect.' });
        expect(prisma.loginAttempt.create).toHaveBeenCalledWith(
          expect.objectContaining({
            data: expect.objectContaining({ success: false }),
          })
        );
      });

      it('should rate limit after 5 failed attempts', async () => {
        (prisma.loginAttempt.count as Mock).mockResolvedValue(5);

        const formData = new FormData();
        formData.append('email', 'admin@test.com');
        formData.append('password', 'anypassword');

        const result = await loginAdminAction(null, formData);

        expect(result).toEqual({ error: 'Trop de tentatives. Réessayez dans 15 minutes.' });
        expect(prisma.adminUser.findUnique).not.toHaveBeenCalled();
      });

      it('should succeed with valid credentials', async () => {
        (bcrypt.compare as Mock).mockResolvedValue(true);

        const formData = new FormData();
        formData.append('email', 'admin@test.com');
        formData.append('password', 'correctpassword');

        await expect(loginAdminAction(null, formData)).rejects.toThrow('REDIRECT');
        expect(redirect).toHaveBeenCalledWith('/admin');
      });
    });
  });

  describe('Contact Form Validation', () => {
    const validFormData = () => {
      const fd = new FormData();
      fd.append('name', 'John Doe');
      fd.append('email', 'john@example.com');
      fd.append('subject', 'Test Subject');
      fd.append('message', 'This is a valid message that is long enough.');
      fd.append('timestamp', (Date.now() - 5000).toString()); // 5 seconds ago - past but not too recent
      return fd;
    };

    describe('submitContactMessageAction', () => {
      it('should reject empty name', async () => {
        const formData = validFormData();
        formData.set('name', '');

        const result = await submitContactMessageAction(formData);

        expect(result).toEqual({ error: 'Données invalides' });
      });

      it('should reject name exceeding max length', async () => {
        const formData = validFormData();
        formData.set('name', 'a'.repeat(81));

        const result = await submitContactMessageAction(formData);

        expect(result).toEqual({ error: 'Données invalides' });
      });

      it('should reject empty email', async () => {
        const formData = validFormData();
        formData.set('email', '');

        const result = await submitContactMessageAction(formData);

        expect(result).toEqual({ error: 'Données invalides' });
      });

      it('should reject invalid email format', async () => {
        const formData = validFormData();
        formData.set('email', 'not-an-email');

        const result = await submitContactMessageAction(formData);

        expect(result).toEqual({ error: 'Données invalides' });
      });

      it('should reject empty subject', async () => {
        const formData = validFormData();
        formData.set('subject', '');

        const result = await submitContactMessageAction(formData);

        expect(result).toEqual({ error: 'Données invalides' });
      });

      it('should reject subject exceeding max length', async () => {
        const formData = validFormData();
        formData.set('subject', 'a'.repeat(121));

        const result = await submitContactMessageAction(formData);

        expect(result).toEqual({ error: 'Données invalides' });
      });

      it('should reject empty message', async () => {
        const formData = validFormData();
        formData.set('message', '');

        const result = await submitContactMessageAction(formData);

        expect(result).toEqual({ error: 'Données invalides' });
      });

      it('should reject message too short', async () => {
        const formData = validFormData();
        formData.set('message', 'short');

        const result = await submitContactMessageAction(formData);

        expect(result).toEqual({ error: 'Données invalides' });
      });

      it('should reject message exceeding max length', async () => {
        const formData = validFormData();
        formData.set('message', 'a'.repeat(5001));

        const result = await submitContactMessageAction(formData);

        expect(result).toEqual({ error: 'Données invalides' });
      });

      it('should reject honeypot filled', async () => {
        const formData = validFormData();
        formData.set('website', 'bot-filled');

        const result = await submitContactMessageAction(formData);

        expect(result).toEqual({ ok: true });
        expect(prisma.contactMessage.create).not.toHaveBeenCalled();
      });

      it('should reject timestamp too recent (< 3s)', async () => {
        const formData = validFormData();
        formData.set('timestamp', (Date.now() - 1000).toString());

        const result = await submitContactMessageAction(formData);

        expect(result).toEqual({ error: 'Soumission trop rapide. Veuillez patienter.' });
      });

      it('should accept valid submission', async () => {
        (prisma.contactMessage.count as Mock).mockResolvedValueOnce(0).mockResolvedValueOnce(0);

        const formData = validFormData();

        const result = await submitContactMessageAction(formData);

        expect(result).toEqual({ ok: true });
        expect(prisma.contactMessage.create).toHaveBeenCalled();
      });

      it('should rate limit by IP (5 per hour)', async () => {
        (prisma.contactMessage.count as Mock).mockResolvedValueOnce(5);

        const formData = validFormData();

        const result = await submitContactMessageAction(formData);

        expect(result).toEqual({ error: 'Trop de messages. Réessayez dans 1 heure.' });
      });
    });
  });

  describe('URL Protocol Validation', () => {
    const validProjectData = () => {
      const fd = new FormData();
      fd.append('titleFr', 'Test Project');
      fd.append('subtitleFr', 'Test Subtitle');
      fd.append('descriptionFr', 'Test description that is long enough');
      fd.append('year', '2024');
      return fd;
    };

    const validCertData = () => {
      const fd = new FormData();
      fd.append('titleFr', 'Test Certification');
      fd.append('issuer', 'Test Issuer');
      fd.append('year', '2024');
      return fd;
    };

    describe('createProjectAction', () => {
      it('should reject javascript: protocol in githubUrl', async () => {
        (getAdminSession as Mock).mockResolvedValue({ userId: 'admin-1', email: 'admin@test.com', name: 'Admin' });

        const formData = validProjectData();
        formData.append('githubUrl', 'javascript:alert(1)');

        const result = await createProjectAction(formData);

        expect(result).toBeUndefined();
        expect(prisma.project.create).not.toHaveBeenCalled();
      });

      it('should reject data: protocol in githubUrl', async () => {
        (getAdminSession as Mock).mockResolvedValue({ userId: 'admin-1', email: 'admin@test.com', name: 'Admin' });

        const formData = validProjectData();
        formData.append('githubUrl', 'data:text/html,<script>alert(1)</script>');

        const result = await createProjectAction(formData);

        expect(result).toBeUndefined();
        expect(prisma.project.create).not.toHaveBeenCalled();
      });

      it('should reject javascript: protocol in demoUrl', async () => {
        (getAdminSession as Mock).mockResolvedValue({ userId: 'admin-1', email: 'admin@test.com', name: 'Admin' });

        const formData = validProjectData();
        formData.append('demoUrl', 'javascript:alert(1)');

        const result = await createProjectAction(formData);

        expect(result).toBeUndefined();
        expect(prisma.project.create).not.toHaveBeenCalled();
      });

      it('should accept valid HTTPS URLs', async () => {
        (getAdminSession as Mock).mockResolvedValue({ userId: 'admin-1', email: 'admin@test.com', name: 'Admin' });
        (prisma.project.create as Mock).mockResolvedValue({ id: 'proj-1' });

        const formData = validProjectData();
        formData.append('githubUrl', 'https://github.com/user/repo');
        formData.append('demoUrl', 'https://demo.example.com');

        await createProjectAction(formData);

        expect(prisma.project.create).toHaveBeenCalledWith(
          expect.objectContaining({
            data: expect.objectContaining({
              githubUrl: 'https://github.com/user/repo',
              demoUrl: 'https://demo.example.com',
            }),
          })
        );
      });
    });

    describe('createCertificationAction', () => {
      it('should reject javascript: protocol in verifyUrl', async () => {
        (getAdminSession as Mock).mockResolvedValue({ userId: 'admin-1', email: 'admin@test.com', name: 'Admin' });

        const formData = validCertData();
        formData.append('verifyUrl', 'javascript:alert(1)');

        const result = await createCertificationAction(formData);

        expect(result).toBeUndefined();
        expect(prisma.certification.create).not.toHaveBeenCalled();
      });

      it('should reject data: protocol in verifyUrl', async () => {
        (getAdminSession as Mock).mockResolvedValue({ userId: 'admin-1', email: 'admin@test.com', name: 'Admin' });

        const formData = validCertData();
        formData.append('verifyUrl', 'data:text/html,<script>alert(1)</script>');

        const result = await createCertificationAction(formData);

        expect(result).toBeUndefined();
        expect(prisma.certification.create).not.toHaveBeenCalled();
      });

      it('should accept valid HTTPS verifyUrl', async () => {
        (getAdminSession as Mock).mockResolvedValue({ userId: 'admin-1', email: 'admin@test.com', name: 'Admin' });
        (prisma.certification.create as Mock).mockResolvedValue({ id: 'cert-1' });

        const formData = validCertData();
        formData.append('verifyUrl', 'https://verify.example.com/cert');

        await createCertificationAction(formData);

        expect(prisma.certification.create).toHaveBeenCalledWith(
          expect.objectContaining({
            data: expect.objectContaining({
              verifyUrl: 'https://verify.example.com/cert',
            }),
          })
        );
      });
    });
  });

  describe('Input Sanitization', () => {
    describe('createBlogPostAction', () => {
      it('should sanitize HTML content', async () => {
        (getAdminSession as Mock).mockResolvedValue({ userId: 'admin-1', email: 'admin@test.com', name: 'Admin' });
        (prisma.blogPost.create as Mock).mockResolvedValue({ id: 'post-1' });

        const formData = new FormData();
        formData.append('titleFr', 'Test Post');
        formData.append('excerptFr', 'Test excerpt that is long enough');
        formData.append('contentFr', '<p>Safe content that is long enough to pass validation</p><script>alert(1)</script>');

        await createBlogPostAction(formData);

        expect(sanitizeHtml).toHaveBeenCalledWith('<p>Safe content that is long enough to pass validation</p><script>alert(1)</script>');
        expect(prisma.blogPost.create).toHaveBeenCalledWith(
          expect.objectContaining({
            data: expect.objectContaining({
              contentFr: expect.any(String),
            }),
          })
        );
      });
    });

    describe('submitContactMessageAction', () => {
      it('should sanitize message and subject', async () => {
        (prisma.contactMessage.count as Mock).mockResolvedValueOnce(0).mockResolvedValueOnce(0);

        const formData = new FormData();
        formData.append('name', 'John Doe');
        formData.append('email', 'john@example.com');
        formData.append('subject', '<script>alert(1)</script>Test Subject');
        formData.append('message', '<p>Test message</p><script>alert(1)</script>');
        formData.append('timestamp', (Date.now() - 5000).toString());

        await submitContactMessageAction(formData);

        expect(sanitizeText).toHaveBeenCalledWith('<script>alert(1)</script>Test Subject');
        expect(sanitizeText).toHaveBeenCalledWith('<p>Test message</p><script>alert(1)</script>');
      });
    });
  });
});