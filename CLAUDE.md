# CLAUDE.md

This file complements [AGENTS.md](AGENTS.md) and [docs/architecture.md](docs/architecture.md) — read those first. This file adds operational detail that isn't already documented there; it doesn't repeat them.

## 1. Project overview

Application Tracker: a Next.js App Router app for tracking job applications (companies, job posts, applications, stage history, documents). Session-cookie auth with email/password.

## 2. Technology stack and versions

- Next.js 16.5.1 (App Router) — **breaking changes vs. training data; see AGENTS.md's node_modules/next/dist/docs/ instruction before writing framework code.**
- React 19.3.1 / React DOM 19.3.1
- TypeScript 5, `strict: true`, plus `noUncheckedIndexedAccess` and `noImplicitOverride`
- Tailwind CSS v4 (`@tailwindcss/turbopack`, no `tailwind.config` file — config lives in `globals.css`)
- shadcn/ui (`style: "radix-nova"`) on top of `radix-ui` / `@base-ui/react`, icons from `lucide-react`
- Drizzle ORM + `pg` against PostgreSQL; migrations via `drizzle-kit`
- Validation: Zod v4 (note `z.flattenError`, `error:` option instead of v3's `message:` — v4 API, don't write v3-style code)
- Auth: `jose` (JWT) + `@node-rs/argon2` (password hashing), session via `httpOnly` cookie
- Env validation: `@t3-oss/env-nextjs`
- Forms: `react-hook-form` + `@hookform/resolvers/zod`
- Testing: Vitest + Testing Library (jsdom) for unit/component, Playwright for e2e
- Package manager: **pnpm** (`packageManager: pnpm@10.33.2`) — use `pnpm`, not npm/yarn
- Node >=22 (see `.nvmrc`)

## 3–4. Architecture and folder structure

Fully documented in [docs/architecture.md](docs/architecture.md): directory layout, the one-way dependency rule (`app -> features -> components/ui, hooks, lib, config, types`), and feature module shape. Do not duplicate that here — read it.

The concrete API-layer pattern (schema → service → route → barrel → client api → Postman) is documented in [AGENTS.md](AGENTS.md) with `src/features/company` and `src/features/auth` as worked references. Follow it exactly for any new endpoint.

## 5. Development commands

```
pnpm dev            # next dev
pnpm build          # next build (standalone output)
pnpm start          # next start
pnpm lint           # eslint
pnpm typecheck      # next typegen && tsc --noEmit
pnpm format         # prettier --write .
pnpm format:check   # prettier --check .
pnpm test           # vitest run
pnpm test:watch     # vitest
pnpm e2e            # playwright test
pnpm db:up / db:down        # docker compose db
pnpm db:generate             # drizzle-kit generate (after editing src/lib/db/schema.ts)
pnpm db:migrate               # drizzle-kit migrate
pnpm db:studio                # drizzle-kit studio
```

Husky + lint-staged run ESLint/Prettier on staged files at pre-commit (see `package.json` `lint-staged`). CI (`.github/workflows/ci.yml`, per docs/architecture.md) runs lint, typecheck, format check, tests, and build.

**After any change**, run `pnpm lint`, `pnpm typecheck`, and `pnpm test` (and `pnpm format:check` if touching formatting-sensitive files) before calling the task done. Fix anything your change broke.

## 6–7. Coding standards / TypeScript conventions

- Strict TypeScript everywhere; never use `any`. `noUncheckedIndexedAccess` is on, so indexed/array access is `T | undefined` — handle it instead of asserting it away.
- Path alias `@/*` → `./src/*`; use it instead of relative `../../..` imports across top-level folders.
- Prettier is authoritative for formatting (100 print width, double quotes, trailing commas, Tailwind class sorting via `prettier-plugin-tailwindcss`) — don't hand-format against it.
- `server-only` is imported at the top of server-only modules (services, `src/lib/db`). Never import a `server-only` module from client component code.
- Error classes for business-rule failures follow the `<Thing><Reason>Error extends Error` pattern (`CompanyConflictError`, `EmailInUseError`), constructed with the offending field/value, thrown from the service layer, caught in the route handler.

## 8–10. Next.js / Server vs Client Components

- Default to Server Components. `"use client"` is used only where interactivity is required (forms, e.g. `login-form.tsx`, `signup-form.tsx` use `react-hook-form` + router navigation).
- `next.config.ts` has `cacheComponents: true` and `partialPrefetching: true` enabled — these are newer/experimental Next.js caching primitives; check the bundled docs (per AGENTS.md) before assuming classic `fetch` cache semantics or `revalidate` behavior apply unchanged.
- Route handlers live under `src/app/api/**/route.ts`; `src/app` otherwise stays thin (routes/layouts/metadata), composing feature components — no domain logic there.
- Security headers (`X-Frame-Options`, HSTS, etc.) are set globally in `next.config.ts`'s `headers()` — don't duplicate them per-route.
- `output: "standalone"` — the Dockerfile builds on this; don't remove it without updating the Dockerfile.

## 11. Data fetching and caching

No TanStack Query / SWR dependency is installed — client-side calls go through the plain `apiRequest` wrapper (`src/lib/api/client.ts`) and component-local state (see `login-form.tsx`). Don't introduce a data-fetching library without checking with the user first (AGENTS.md: "Do not introduce a new library without a good reason").

## 12. API routes and server actions

See AGENTS.md §"API creation rules" — this is the authoritative, step-by-step spec (schema layer, service layer, route handler, feature barrel, client API, Postman collection) and must be followed for every new or changed endpoint, including the same-change Postman update.

No server actions are currently implemented; all mutations go through `src/app/api/**/route.ts` route handlers called via `apiRequest`.

## 13–14. Styling and UI components

- Tailwind v4, no JS config file (`components.json` points `tailwind.css` at `src/app/globals.css`, `tailwind.config: ""`).
- Class merging: always use `cn()` from `src/lib/utils.ts` (`clsx` + `tailwind-merge`), never string-concatenate conditional classes.
- Variants: `class-variance-authority` (see `src/components/ui/button.tsx` pattern).
- `src/components/ui` holds generic, domain-agnostic shadcn primitives (button, dialog, field, input, select, calendar, combobox, etc.) — reuse these; don't hand-roll a new primitive that duplicates one already there. Feature-specific composed components live inside the feature (e.g. `src/features/auth/components/`).
- Theming via `next-themes` (per docs/architecture.md); `next/font/google` (`Geist`/`Geist_Mono`) is wired in `layout.tsx` via CSS variables — reuse those variables rather than adding new font loaders.

## 15. State management

No global state library present. Server session state lives in the httpOnly cookie (`src/features/auth/session.ts` + `token.ts`); client state is local component state / `react-hook-form`. Don't add Redux/Zustand/Context-based global stores without discussing — current scale doesn't need one.

## 16. Error handling and loading states

- Server: every route handler is wrapped in `withErrorHandling` (`src/lib/api-response.ts`), which logs unexpected errors and returns a generic 500 message in production, the real error message otherwise. Typed service errors are caught explicitly per-route and mapped to a status + code (see AGENTS.md rules and `src/app/api/companies/route.ts` as the reference).
- Client: `apiRequest` throws `ApiRequestError` (has `.code`, `.message`, `.fields`, `.status`) or `ApiNetworkError`. Forms catch `ApiRequestError`, map `.fields` onto `react-hook-form` field errors via `setError`, and set a `root` error for the general message (see `login-form.tsx`).
- A global 401 interceptor in `src/lib/api/client.ts` redirects the browser to `/login` via a full reload — be aware this is intentional (drops client state) and don't "fix" it into a `router.push`.
- `src/app/error.tsx` and `src/app/not-found.tsx` exist as the root error/not-found boundaries — extend those rather than adding ad hoc ones unless a route genuinely needs a nested boundary.

## 17. Form validation

`react-hook-form` + `@hookform/resolvers/zod` + the same Zod schema the API route validates with (imported from the feature's `schemas.ts`), so client and server validation never drift. Optional form strings use `z.preprocess(emptyToUndefined, …)` per AGENTS.md.

## 18. Authentication and authorization

Implemented (`src/features/auth`): signup/login/logout via `src/app/api/auth/*`, password hashing with `@node-rs/argon2` (`password.ts`), session JWT signing/verification with `jose` (`token.ts`), session cookie management (`session.ts`, httpOnly, `secure` in production, `sameSite: lax`). Route handlers that require auth call `getSession()` first and return 401 via `apiError` on failure — follow this exactly for new protected routes; there is no middleware-based auth guard currently (check `src/proxy.ts` if adding one, since its role wasn't fully inspected here — **unknown**, confirm before assuming it does or doesn't handle auth).

No role/permission system beyond `roles` existing as a DB table referenced by `applicationStages`/history is evident in the inspected service/route code — authorization beyond "is logged in" is **not yet implemented**; don't assume per-resource ownership checks exist unless you add them.

## 19. Database conventions

Drizzle ORM, schema in `src/lib/db/schema.ts`, migrations in `drizzle/` (generated — don't hand-edit). Conventions observed in the existing schema:

- Soft deletes via `isDeleted: boolean` default `false`, filtered with `eq(table.isDeleted, false)` in every query that should exclude them (see `company/service.ts`). Partial unique indexes scope uniqueness to `isDeleted = false` (e.g. `companies_domain_active_unique`).
- `createdAt`/`updatedAt` timestamps with `withTimezone: true`, `.defaultNow()`, and `.$onUpdate(() => new Date())` on every table that has them.
- Foreign keys via `.references(() => otherTable.id)`; index the FK column (`index("<table>_<col>_idx")`).
- CHECK constraints for invariants that span columns (e.g. `job_posts_expiry_check`, `application_stage_transition_check`).
- In the service layer, when a `columns` selection already matches the public return shape, return it directly — don't add a no-op mapping function (per AGENTS.md).

Run `pnpm db:generate` after editing `schema.ts`, then `pnpm db:migrate`. `pnpm db:up`/`db:down` manage the local Postgres via `docker-compose.yml`.

## 20. Security best practices

- Never read `.env` values into chat/output; never commit secrets. All env vars are declared and validated in `src/lib/env.ts` (`@t3-oss/env-nextjs` + zod) — add new vars there (server vs. client schema, `NEXT_PUBLIC_` prefix for client), then to `runtimeEnv`, then document in `.env.example`, per docs/architecture.md. Import `env` from `@/lib/env`; don't read `process.env` directly in feature code.
- Session cookie is httpOnly + `secure` in production + `sameSite: lax` — don't weaken this.
- Global security headers are already set in `next.config.ts` (nosniff, frame deny, strict referrer policy, permissions policy, HSTS) and `poweredByHeader: false`.
- Validate and sanitize all untrusted input through Zod `safeParse` at the route boundary — never trust `request.json()` output directly.
- Password hashing uses `@node-rs/argon2`; don't substitute a weaker scheme.

## 21. Performance

The `vercel-react-best-practices` skill is available in this repo (`.claude/skills/vercel-react-best-practices`) — consult it when writing or reviewing React/Next.js code for performance-sensitive patterns. `cacheComponents` / `partialPrefetching` are enabled experimentally in `next.config.ts`; understand their current semantics from the bundled Next.js docs before relying on them.

## 22. SEO and accessibility

`robots.ts` and `sitemap.ts` exist under `src/app` and are wired through `siteConfig`/`env.NEXT_PUBLIC_SITE_URL` in `metadata`/`layout.tsx`. Use shadcn/Radix primitives (already accessible by default) rather than raw divs for interactive UI; keep semantic HTML and responsive layouts for any new page/component — no specific a11y tooling (e.g. axe) is currently wired into tests (**unknown/future**: consider the `design:accessibility-review` skill if deeper auditing is needed).

## 23. Testing

- Unit/component: Vitest + Testing Library (jsdom), colocated as `*.test.ts(x)` next to the code (see `password.test.ts`, `schemas.test.ts`, `token.test.ts`, `api-response.test.ts`, `client.test.ts`, `utils.test.ts`). `vitest.config.mts`, `vitest.setup.ts`, and `vitest.server-only-shim.ts` configure the environment (the shim lets `server-only` modules be imported in tests).
- E2E: Playwright, `e2e/smoke.spec.ts`, config in `playwright.config.ts`.
- Write/extend tests alongside any service, schema, or utility change; run `pnpm test` before considering work done.

## 24. Git and code management

- Conventional-commit-style messages are used in history (`feat(job posts): add routes`, `docs(agent): …`, `refactor: …`) — follow that style (`type(scope): summary`).
- Husky pre-commit + lint-staged auto-fixes ESLint/Prettier on staged `.ts/.tsx/.js/.mjs` and formats `.json/.md/.css/.yml` — don't bypass with `--no-verify`.
- Keep changes scoped to the feature/file set the task requires; don't touch unrelated files.

## 25. Build and deployment

`pnpm build` → standalone server output. `Dockerfile` builds a non-root image (`docker build -t application-tracker .`). Health check: `GET /api/health`. `SKIP_ENV_VALIDATION=1` skips env validation for builds without secrets (e.g. Docker image build stage). Full detail in [docs/architecture.md](docs/architecture.md).

## Working rules for Claude Code on this repo

- Read AGENTS.md and docs/architecture.md (and this file) before making changes; read the actual file(s) you're about to touch, not just this summary.
- Follow the AGENTS.md API-creation steps exactly for any new/changed endpoint, including the Postman collection update in the same change.
- Reuse existing `components/ui` primitives, `src/lib` utilities, and established per-feature patterns instead of introducing new ones.
- Don't introduce a new dependency (state library, data-fetching library, UI kit, etc.) without a clear reason — ask first if unsure.
- Don't change the DB schema/migrations, auth/session mechanism, or dependency-direction rules without flagging it — these are structural decisions.
- Respect the Next.js version's breaking changes: consult `node_modules/next/dist/docs/` before writing framework-level code (routing, caching, config) that might rely on stale assumptions.
- After changes, run `pnpm lint`, `pnpm typecheck`, and `pnpm test`; fix anything that broke. Don't claim a task complete without having run these.
- Use pnpm, not npm/yarn, for all package operations.

## Unknowns / not yet determined from inspection

- `src/proxy.ts`'s exact role (middleware-equivalent in this Next.js version?) was not inspected in depth — verify its behavior before assuming it does or doesn't gate auth/routes.
- No row-level authorization (e.g., "can user X edit company Y") was found in the inspected service/route code beyond session-required checks — confirm whether this is intentional for the current scope before adding features that assume per-user ownership enforcement.
- `.github/workflows/ci.yml` is referenced by docs/architecture.md but was not inspected here to confirm its exact current steps.
