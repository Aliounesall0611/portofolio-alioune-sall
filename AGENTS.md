<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

## Project Overview

**Next.js 16.5.1** portfolio with **React 19**, **TypeScript**, **Prisma/PostgreSQL**, **next-intl** (fr/en), **Tailwind CSS v4**, **shadcn/ui** (radix-nova), **@react-three/fiber** for 3D.

Package manager: **pnpm 12.29.0** (see `packageManager` in package.json).

---

## Commands

| Task | Command |
|------|---------|
| Dev server | `pnpm dev` |
| Build (includes prisma generate) | `pnpm build` |
| Typecheck only | `pnpm exec tsc --noEmit` |
| Lint only | `pnpm lint` |
| Prisma generate | `pnpm exec prisma generate` |
| Prisma migrate (dev) | `pnpm exec prisma migrate dev` |
| Prisma seed | `pnpm exec tsx prisma/seed.ts` |
| Prisma studio | `pnpm exec prisma studio` |

**Required order in CI:** `prisma generate` → `tsc --noEmit` → `lint` → `build`

---

## Architecture Notes

- **App Router** with `[locale]` segment (`src/app/[locale]/...`)
- **Path aliases:** `@/*` → `./src/*` (tsconfig.json)
- **i18n:** `next-intl` with `fr` (default) and `en` locales; messages in `messages/{fr,en}.json`
- **Database:** Prisma + PostgreSQL via Neon serverless HTTP adapter (`src/lib/prisma.ts`)
  - Connection string cleaned of quotes in `prisma.ts:18-19`
  - Global singleton pattern for dev hot-reload
- **Auth:** JWT in `httpOnly` cookie (`admin_session`), 24h expiry (`src/lib/auth.ts`)
- **Admin routes:** `/admin/*` (protected by middleware/session check)
- **3D:** `@react-three/fiber` + `@react-three/drei` + `gsap` in `src/components/3d/`
- **PDF generation:** `@react-pdf/renderer` for CV (`src/components/cv-templates/`)
- **UI components:** shadcn/ui (Radix Nova) in `src/components/ui/`, custom in `src/components/`
- **Data:** Static data in `src/data/portfolio-data.ts` and `src/data/cv-data.ts`, synced to DB via seed

---

## Database Schema (Prisma)

Key models: `AdminUser`, `Project`, `SkillCategory`/`Skill`, `Certification`, `Education`, `ContactMessage`, `AuditLog`, `BlogPost`.

Run `pnpm exec prisma generate` after schema changes. Migrations in `prisma/migrations/`.

---

## Environment Variables

Required:
- `DATABASE_URL` — PostgreSQL connection string (Neon)
- `AUTH_SECRET` — JWT signing key (min 32 chars)
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — for seed script
- `NEXT_PUBLIC_SITE_URL` — for sitemap/robots

Optional (Resend for contact form):
- `RESEND_API_KEY`
- `CONTACT_EMAIL_TO`

---

## Testing / Verification

No test framework configured. Verify manually:
1. `pnpm build` succeeds
2. `pnpm dev` loads homepage at `http://localhost:3000/fr`
3. Admin login at `/admin/login`
4. 3D scene renders on homepage
5. Language switcher toggles fr/en

---

## Gotchas

- **Build fails without `prisma generate`** — it's in `build` script but run manually if skipped
- **DATABASE_URL quotes** — Vercel adds quotes; `prisma.ts` strips them
- **Tailwind v4** — uses `@tailwindcss/postcss` + `@tailwindcss/turbopack`; no `tailwind.config.ts`
- **ESLint** — flat config (`eslint.config.mjs`) extends `eslint-config-next`
- **pnpm workspace** — allows builds for native deps (Prisma, swc, esbuild, etc.)
- **Node 22** — CI uses Node 22; ensure local matches
- **React 19** — uses `react-jsx` transform; check for deprecated APIs