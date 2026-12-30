'use client';

import dynamic from 'next/dynamic';

export const CreateProjectForm = dynamic(() => import('@/components/admin/create-project-form').then((mod) => mod.CreateProjectForm), {
  ssr: false,
  loading: () => <div className="h-fit animate-pulse bg-muted/50 rounded-2xl p-6" aria-hidden="true" />,
});

export const CreateSkillForm = dynamic(() => import('@/components/admin/create-skill-form').then((mod) => mod.CreateSkillForm), {
  ssr: false,
  loading: () => <div className="h-fit animate-pulse bg-muted/50 rounded-2xl p-6" aria-hidden="true" />,
});

export const CreateCertificationForm = dynamic(() => import('@/components/admin/create-certification-form').then((mod) => mod.CreateCertificationForm), {
  ssr: false,
  loading: () => <div className="h-fit animate-pulse bg-muted/50 rounded-2xl p-6" aria-hidden="true" />,
});

export const BlogCrudSection = dynamic(() => import('@/components/admin/blog-crud-section').then((mod) => mod.BlogCrudSection), {
  ssr: false,
  loading: () => <div className="h-fit animate-pulse bg-muted/50 rounded-2xl p-6" aria-hidden="true" />,
});