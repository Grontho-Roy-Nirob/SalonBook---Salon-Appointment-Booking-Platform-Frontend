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

- `salon-book`: Next.js 16.5.1 / React 19.3.1 App Router in TypeScript (strict), Tailwind CSS v4, ESLint 10 flat config. Single npm package (`package-lock.json`); no tests, CI, or backend yet.
- Commands: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`. There is no `test` or `typecheck` script — use `npx tsc --noEmit` to type-check and `npx eslint` for a single file/lint scope.
- App root is `src/app/` (`layout.tsx`, `page.tsx`, `globals.css`), `@/*` maps to `./src/*`, static files in `public/`. `README.md` still says `app/page.tsx` (stale create-next-app text).
- `next.config.ts` sets `reactCompiler: true` and processes Tailwind v4 via `turbopack.rules["*.css"] = ["@tailwindcss/turbopack"]`; there is no `postcss.config.mjs`. With `--webpack`, Tailwind instead requires `@tailwindcss/postcss` plus a `postcss.config.mjs`.
- Turbopack is the default bundler for `next dev` and `next build` (Next.js 16). `node_modules/next/dist/docs/llms.txt` indexes the bundled version-matched docs.
- `next-env.d.ts` is generated/gitignored and imports `.next/dev/types/routes.d.ts` — do not edit it. `.env` is empty/gitignored; no env vars are needed for the current scaffold.
