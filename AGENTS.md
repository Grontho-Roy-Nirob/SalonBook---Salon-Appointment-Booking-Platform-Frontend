<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Repo specifics

- `salon-book`: Next.js 16.5.1 / React 19.3.1 App Router (TypeScript strict), Tailwind CSS v4, shadcn v4 `base-nova` on `@base-ui/react` (not Radix), ESLint 10 flat config. Single npm package; no tests or CI.
- Commands: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`, plus `npx tsx scripts/create-admin.ts` (admin seed). No `test`/`typecheck` script — use `npx tsc --noEmit` and `npx eslint src/path.tsx` for focused checks.
- Baseline verification failures (pre-existing, not from your edits): `npm run lint` reports 2 `react-hooks/set-state-in-effect` errors in `src/components/ui/carousel.tsx` and `src/hooks/use-mobile.ts` plus an unused `Sparkles` warning in `Navbar.tsx`; `npx tsc --noEmit` and `npm run build` fail with TS2306/TS2344 because generated `.next/{dev/,}types/validator.ts` imports every `page.tsx`/`layout.tsx` as a module. Give placeholder routes a default export (or delete them) to unblock.
- `.env` is gitignored and locally populated (never commit): `MONGODB_URI`, `MONGODB_DB`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `IMGBB_API_KEY`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
- Auth/DB: `src/lib/auth.ts` constructs `new MongoClient(process.env.MONGODB_URI as string)` at module load (missing URI breaks imports), with `mongodbAdapter`, email/password (min 6), Google OAuth, and `user.role` default `"customer"`, `input: false` (cannot be set via sign-up). `src/app/api/auth/[...all]/route.ts` exports `POST, GET` via `toNextJsHandler`; `src/lib/auth-client.ts` uses `createAuthClient({ baseURL: process.env.BETTER_AUTH_URL })`.
- Admin bootstrap: `scripts/create-admin.ts` (`npx tsx scripts/create-admin.ts`) signs up `ADMIN_*` via `auth.api.signUpEmail`, then directly sets `role: "admin", isBlocked: false` in the `user` collection; no-ops if the email exists.
- Auth UI: `/sign-in` and `/sign-up` are implemented (`src/app/(public)/sign-*/page.tsx`, `src/components/auth/Sign{In,Up}Form.tsx`) using `authClient`, redirecting by `user.role` to `/dashboard/admin` or `/dashboard/customer`. Google sign-up carries the chosen image in an `sb_pending_image` cookie consumed by the `auth.ts` session-create `after` hook. `AuthContext.tsx`/`useAuth.ts` remain empty and root `layout.tsx` renders `<Navbar />` with defaults, so signed-in nav state is not wired yet.
- Image upload: `POST /api/upload-image` proxies base64 to ImgBB with `IMGBB_API_KEY` (keep key server-side); max 5 MB, JPG/PNG/WEBP/GIF.
- 41 TS/TSX files are 0-byte/whitespace placeholders: 19 `src/app/` routes/layouts (mostly `dashboard/`, `payment/`, `(private)/`, `(public)/services`; `(public)/sign-in` and `sign-up` are real), all `src/components/{home,dashboard,services}/*` and `src/components/shared/{Loading,PageHeader}.tsx`, `src/constants/*`, `src/contexts/*`, `src/types/*`, `src/hooks/useAuth.ts`. Everything else (mostly `src/components/ui/*`, `src/components/auth/*`, `src/lib/*`) is implemented.
- `src/app/page.tsx` is the real `/` (Navbar + Footer, empty `<main />`); `src/app/(public)/page.tsx` also maps to `/` — resolve the duplicate-route conflict before implementing both. `Navbar.tsx` links to `/services`, `/sign-in`, `/sign-up`, `/salon-details` (no directory), `/dashboard/{admin,customer}` and takes `isLoggedIn`/`userName`/`userRole`/`onLogout` props from its caller.
- `components.json` aliases `@/components`, `@/components/ui`, `@/lib/utils`, `@/hooks`; `@/*` → `./src/*`. `src/lib/utils.ts` re-exports `cn` from the `cn` npm package. Base UI primitives compose via the `render` prop, not `asChild`.
- `next.config.ts` sets `reactCompiler: true` and processes Tailwind v4 via `turbopack.rules["*.css"] = ["@tailwindcss/turbopack"]`; there are no `postcss.config.mjs` or `tailwind.config.*` files (tokens in `src/app/globals.css`, fonts via `next/font/google` in `src/app/layout.tsx`). With `--webpack`, Tailwind instead requires `@tailwindcss/postcss` plus `postcss.config.mjs`. Turbopack is default for `dev`/`build`; `node_modules/next/dist/docs/llms.txt` indexes bundled version-matched docs.
- `next-env.d.ts` is generated/gitignored (imports `.next/dev/types/routes.d.ts`) — do not edit it. `README.md` still says `app/page.tsx` (stale).
