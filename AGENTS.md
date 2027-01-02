<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# SalonBook — Repository Guide

SalonBook is a salon appointment booking platform frontend: public service browsing and booking, email/password + Google authentication via Better Auth, and role-separated admin/customer dashboards.

## Stack & Commands

- Next.js 16.5.1 / React 19.3.1 App Router, TypeScript strict, Tailwind CSS v4, shadcn v4 `base-nova` on `@base-ui/react` (not Radix), ESLint 10 flat config. Single npm package; no test suite or CI.
- Commands: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`, plus `npx tsx scripts/create-admin.ts` (admin seed). No `test`/`typecheck` script — use `npx tsc --noEmit` and `npx eslint src/path.tsx` for focused checks.
- `next.config.ts` sets `reactCompiler: true` and processes Tailwind v4 via `turbopack.rules["*.css"] = ["@tailwindcss/turbopack"]`; there are no `postcss.config.mjs` or `tailwind.config.*` files (tokens in `src/app/globals.css`, fonts via `next/font/google` in `src/app/layout.tsx`). With `--webpack`, Tailwind instead requires `@tailwindcss/postcss` plus `postcss.config.mjs`. Turbopack is default for `dev`/`build`; `node_modules/next/dist/docs/llms.txt` indexes bundled version-matched docs.
- `components.json` aliases `@/components`, `@/components/ui`, `@/lib/utils`, `@/hooks`; `@/*` → `./src/*`. `src/lib/utils.ts` re-exports `cn` from the `cn` npm package. Base UI primitives compose via the `render` prop, not `asChild`.
- `next-env.d.ts` is generated/gitignored (imports `.next/dev/types/routes.d.ts`) — do not edit it. `README.md` is still boilerplate from `create-next-app` (stale).

## Environment & Backend

- `.env` is gitignored and locally populated (never commit): `MONGODB_URI`, `MONGODB_DB`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `IMGBB_API_KEY`, `NEXT_PUBLIC_API_URL`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_PHONE`.
- Auth/DB: `src/lib/auth.ts` constructs `new MongoClient(process.env.MONGODB_URI as string)` at module load (missing URI breaks imports), with `mongodbAdapter`, email/password (min 6), Google OAuth, and `user.role` default `"customer"`, `input: false` (cannot be set via sign-up). `src/app/api/auth/[...all]/route.ts` exports `POST, GET` via `toNextJsHandler`; `src/lib/auth-client.ts` uses `createAuthClient({ baseURL: process.env.BETTER_AUTH_URL })`.
- Admin bootstrap: `scripts/create-admin.ts` (`npx tsx scripts/create-admin.ts`) signs up `ADMIN_*` via `auth.api.signUpEmail`, then directly sets `role: "admin", isBlocked: false` in the `user` collection; no-ops if the email exists.
- Profile data (name, email, phone, image) is read/written against a separate Express API: `GET`/`PATCH ${NEXT_PUBLIC_API_URL}/profile/{id}` in `src/components/dashboard/ProfilePage.tsx`; Better Auth `getSession()` supplies the user id. Phone validation uses a Bangladeshi number pattern.
- Image upload: `POST /api/upload-image` accepts `multipart/form-data` with a `file` field, converts to base64, and proxies to ImgBB using server-side `IMGBB_API_KEY`; max 5 MB, JPG/PNG/WEBP/GIF; returns `{ url }`. Keep the ImgBB key server-side.

## Conventions & Shell

- Design tokens: warm espresso/cocoa/cream palette in `src/app/globals.css` (`--background`, `--foreground`, `--primary`, `--border`, etc., in oklch); fonts Poppins (`--font-poppins`), Playfair Display (`--font-heading`), Geist Mono (`--font-geist-mono`) loaded in `src/app/layout.tsx`, which also mounts the configured `sonner` `<Toaster />`. Use semantic tokens and `cn(...)` rather than hard-coded colors where practical; several implemented components use explicit hex values (e.g. `#7A5C3E`, `#E6DAC6`, `#F8F4EE`).
- `src/components/shared/SiteChrome.tsx` renders `<Navbar />` and `<Footer />` only outside `/dashboard` and `/dashboard/*`; root `layout.tsx` wraps children in `SiteChrome`.
- `Navbar.tsx` takes `isLoggedIn`/`userName`/`userRole`/`onLogout` props (defaults: signed-out) and links to `/services`, `/sign-in`, `/sign-up`, `/salon-details` (no directory yet), `/dashboard/{admin,customer}`. `AuthContext.tsx`/`useAuth.ts` are still empty, so signed-in nav state is not wired globally yet.
- Dashboard shell: `src/components/dashboard/DashboardSidebar.tsx` fetches the Better Auth session client-side and renders `AdminSidebar` or `CustomerSidebar`, both built on `SidebarShell.tsx` (desktop sticky aside + mobile `Sheet` drawer, active-link matching, `authClient.signOut()`). `src/app/dashboard/{admin,customer}/layout.tsx` compose the sidebar with `<main>`; admin/customer profile routes both render the shared `ProfilePage.tsx`.
- Auth UI: `/sign-in` and `/sign-up` are implemented (`src/app/(public)/sign-*/page.tsx`, `src/components/auth/Sign{In,Up}Form.tsx`) using `authClient`. Sign-up redirects to `/sign-in?registered=1`; sign-in redirects by `user.role` to `/dashboard/admin` or `/dashboard/customer`. Google sign-up carries the chosen image in an `sb_pending_image` cookie consumed by the `auth.ts` session-create `after` hook.

## Implementation Status

- Implemented: root layout/chrome (`Navbar`, `Footer`, `SiteChrome`), `/` (`src/app/page.tsx`, Navbar + Footer with empty `<main />`), `/sign-in`, `/sign-up`, auth forms, `POST /api/auth/[...all]`, `POST /api/upload-image`, `scripts/create-admin.ts`, all `src/components/ui/*`, dashboard sidebar components, and both `/dashboard/{admin,customer}/profile` pages.
- 34 TS/TSX files are empty placeholders (33 zero-byte, plus `BookingForm.tsx` with only whitespace): 14 `src/app/` routes/layouts (`(private)/layout.tsx`, `(private)/services/[id]/page.tsx`, `(public)/page.tsx`, `(public)/services/page.tsx`, `dashboard/page.tsx`, `dashboard/admin/{appointments,services,services/add,services/[id]/edit,transactions,users}/page.tsx`, `dashboard/customer/appointments/page.tsx`, `payment/{success,cancel}/page.tsx`), `src/components/{home,dashboard,services}/*` (except `ProfilePage`, `DashboardSidebar`, `SidebarShell`, `AdminSidebar`, `CustomerSidebar`), `src/components/shared/{Loading,PageHeader}.tsx`, `src/constants/*`, `src/contexts/AuthContext.tsx`, `src/types/*`, `src/hooks/useAuth.ts`.
- `src/app/page.tsx` is the real `/`; `src/app/(public)/page.tsx` also maps to `/` — resolve the duplicate-route conflict before implementing both.

## Known Baseline Verification Failures

Pre-existing, not caused by new edits:
- `npm run lint`: 2 `react-hooks/set-state-in-effect` errors in `src/components/ui/carousel.tsx` and `src/hooks/use-mobile.ts`, plus an unused `Sparkles` warning in `src/components/shared/Navbar.tsx`.
- `npx tsc --noEmit` and `npm run build`: TS2306/TS2344 from generated `.next/{dev/,}types/validator.ts` importing the 14 empty `page.tsx`/`layout.tsx` files as modules. Give every placeholder route a default export (or delete it) to unblock.
