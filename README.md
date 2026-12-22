# StackNote

A private web app for moving project ideas from first thought to shipped.

## Stack

- SvelteKit 3, Svelte 5, TypeScript
- Tailwind CSS 4 + daisyUI 5
- Drizzle ORM + MySQL 8
- Better Auth

## Local setup

Requirements: Node 22.17+ and Docker Desktop running.

1. `npm install`
2. `cp .env.example .env`, then fill `BETTER_AUTH_SECRET`, e.g.
   `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`
3. `docker compose up -d --wait` (MySQL on 127.0.0.1:3307)
4. `npm run auth:schema` and `npm run db:push` (add `-- --force` outside an interactive terminal)
5. `npm run dev` and open http://localhost:5173

## Project layout

- `src/routes/` – pages: landing (`+page.svelte`), `(auth)/login` and `signup`, `privacy`, and the signed-in app under `app/` (board, inbox, list, projects, idea detail, guide)
- `src/lib/components/` – UI, grouped as `home` (landing), `auth` and `app`
- `src/lib/server/` – server-only code: Better Auth setup, form actions, the Drizzle schema in `db/`, data access in `data/` and test helpers in `test/`
- `src/lib/*.ts` – shared helpers (stages, theme, search, redirects), most with a `.spec.ts` beside them
- `src/hooks.server.ts` – Better Auth, session loading, redirects and the theme cookie
- `e2e/` – Playwright tests; `helpers.ts` and `ui.ts` hold shared setup
- Imports use the `#lib/*` alias for `src/lib/*`

## Tests

- Unit tests (`*.spec.ts`) run in Vitest's `server` project and need no database.
- DB tests (`*.db.test.ts`) run against the Docker MySQL. A guard refuses any `DATABASE_URL` that isn't localhost/127.0.0.1 on port 3307, so they can never touch a real database.
- E2E tests start the app and need Docker up. `zz-rate-limit.test.ts` is named to sort and run last; it spends the sign-in rate limit for its own client address.

## Scripts

- `npm run dev` – start the dev server
- `npm run build` – production build
- `npm run preview` – preview the production build
- `npm run check` – type-check with svelte-check
- `npm run check:watch` – type-check in watch mode
- `npm run test:unit` – unit tests (add `-- --run` to run once)
- `npm run test:db` – DB integration tests
- `npm run test:e2e` – Playwright end-to-end tests
- `npm test` – unit, then db, then e2e (all need Docker up)
- `npm run db:start` – start MySQL via Docker Compose
- `npm run db:push` – push the schema to the database
- `npm run db:generate` – generate Drizzle migrations
- `npm run db:migrate` – run Drizzle migrations
- `npm run db:studio` – open Drizzle Studio
- `npm run auth:schema` – generate the Better Auth schema
