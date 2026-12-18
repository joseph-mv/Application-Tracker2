# Application Tracker

Next.js (App Router) + TypeScript (strict) + Tailwind CSS v4.

## Getting started

```bash
pnpm install
cp .env.example .env
pnpm db:up        # starts PostgreSQL in Docker (needs Docker Desktop)
pnpm db:generate  # create SQL migration from src/lib/db/schema.ts
pnpm db:migrate   # apply migrations
pnpm dev
```

The app connects via `DATABASE_URL` (see `.env.example`). If the app itself runs in a container, use the DB service host (`db`) instead of `localhost`.

## Scripts

| Script                         | Purpose                  |
| ------------------------------ | ------------------------ |
| `pnpm dev` / `build` / `start` | Develop / build / serve  |
| `pnpm lint` / `typecheck`      | ESLint / TypeScript      |
| `pnpm format` / `format:check` | Prettier                 |
| `pnpm test`                    | Vitest + Testing Library |
| `pnpm e2e`                     | Playwright smoke tests   |

## Structure

- `src/app` - routes only (compose features here)
- `src/features/<name>` - domain code (components, hooks, actions, schemas); don't import another feature's internals
- `src/components/ui` - generic primitives
- `src/lib` - utilities, `env.ts` (validated env vars)
- `src/config` - site configuration

## Production

- Env vars are validated in `src/lib/env.ts` at build time; add new ones there and in `.env.example`.
- `pnpm build` outputs a standalone server; `docker build -t application-tracker .` runs it as a non-root user.
- Health check: `GET /api/health`.
- CI (`.github/workflows/ci.yml`): lint, typecheck, format, test, build.
