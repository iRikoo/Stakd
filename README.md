# Notes Tracker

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

## Scripts

- `npm run dev` – start the dev server
- `npm run build` – production build
- `npm run preview` – preview the production build
- `npm run check` – type-check with svelte-check
- `npm run check:watch` – type-check in watch mode
- `npm run test:unit` – unit tests (Vitest `server` project; add `-- --run` to run once)
- `npm run test:db` – DB integration tests (`*.db.test.ts`); needs Docker MySQL up, and refuses any `DATABASE_URL` that isn't localhost/127.0.0.1 on port 3307
- `npm run test:e2e` – Playwright end-to-end tests
- `npm test` – unit, then db, then e2e (all need Docker up)
- `npm run db:start` – start MySQL via Docker Compose
- `npm run db:push` – push the schema to the database
- `npm run db:generate` – generate Drizzle migrations
- `npm run db:migrate` – run Drizzle migrations
- `npm run db:studio` – open Drizzle Studio
- `npm run auth:schema` – generate the Better Auth schema
