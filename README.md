# StackNote

A private web app for moving project ideas from first thought to shipped. Every idea sits in one of six stages: Idea, Exploring, Planned, Building, Shipped or Parked.

Built with SvelteKit 3, Svelte 5, TypeScript, Tailwind CSS 4, daisyUI 5, Drizzle ORM, MySQL 8 and Better Auth.

## Setup

You need Node 22.17+ and Docker Desktop running.

1. `npm install`
2. `cp .env.example .env`, then set `NOTES_KEY` and `BETTER_AUTH_SECRET`, each to its own output of
   `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`
3. `docker compose up -d --wait` starts MySQL on 127.0.0.1:3307
4. `npm run db:push` creates the tables
5. `npm run dev`, then open http://localhost:5173

Google sign-in is optional. The button appears once `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are both set.

## Email

Password reset links are the only emails. Set `SMTP_USER` and `SMTP_PASSWORD` in `.env` to send them; the defaults suit a Gmail app password. Without them, development saves each email in `.mail/`, and production hides "Forgot password?". Emails to `.test` addresses are never sent in development.

## Encryption

Ideas, notes, links, tags, steps and project names are encrypted with `NOTES_KEY` before they are saved, using AES-256-GCM. Stages, dates, and account names and emails are not. Keep a copy of the key somewhere safe: without it the notes can't be read, and changing it makes existing notes unreadable. Use a different key for each database, and set it on the host too. Anything saved before encryption was added must be converted first, or the app will refuse to load it.

SQL can't search or sort encrypted columns, so `src/lib/server/data/` does that after reading.

## Project layout

| Path                   | What's there                                                                  |
| ---------------------- | ----------------------------------------------------------------------------- |
| `src/routes/`          | Landing page, `(auth)` pages, privacy page and the signed-in app under `app/` |
| `src/lib/components/`  | Shared components at the top, the rest in `app`, `auth` and `home` (landing)  |
| `src/lib/server/data/` | The only code that reads or writes ideas and projects, always for one user    |
| `src/lib/server/`      | Better Auth setup, form actions, the Drizzle schema in `db/` and test helpers |
| `src/lib/*.ts`         | Shared helpers, most with a `.spec.ts` beside them                            |
| `src/hooks.server.ts`  | Session loading, the `/app` sign-in guard and the theme cookie                |
| `e2e/`                 | Playwright tests, with shared steps in `helpers.ts` and `ui.ts`               |

Import from `src/lib` with the `#lib/` alias.

## Checks

| Command             | What it does                                   |
| ------------------- | ---------------------------------------------- |
| `npm run check`     | Type-checks the app and the tests              |
| `npm run format`    | Formats everything with Prettier               |
| `npm run test:unit` | Unit tests, no database needed                 |
| `npm run test:db`   | Database tests                                 |
| `npm run test:e2e`  | Browser tests; starts the dev server if needed |
| `npm test`          | All three test suites                          |

Database and browser tests need Docker running. Database tests refuse any `DATABASE_URL` that isn't on localhost port 3307.

After changing the options in `src/lib/server/auth.ts`, run `npm run auth:schema` and `npm run db:push`.
