# Architecture

Application Tracker is a Next.js (App Router) app for tracking job applications, written in strict TypeScript and styled with Tailwind CSS v4.

> This project uses a Next.js version with breaking changes. Before writing framework code, read the relevant guide in `node_modules/next/dist/docs/` (see [AGENTS.md](../AGENTS.md)).

## Directory layout

| Path                  | Responsibility                                                                 |
| --------------------- | ------------------------------------------------------------------------------ |
| `src/app`             | Routes, layouts, route handlers, metadata. Composes features; no domain logic. |
| `src/features/<name>` | Domain code: components, hooks, server actions, zod schemas, tests.            |
| `src/components/ui`   | Generic, domain-agnostic primitives (buttons, inputs, dialogs).                |
| `src/hooks`           | Shared hooks not tied to a single feature.                                     |
| `src/lib`             | Utilities (`utils.ts`) and validated env vars (`env.ts`).                      |
| `src/config`          | Static site configuration (`site.ts`).                                         |
| `src/types`           | Shared TypeScript types.                                                       |
| `e2e`                 | Playwright smoke tests.                                                        |

## Dependency rules

Imports flow in one direction:

```
app  ->  features  ->  components/ui, hooks, lib, config, types
```

- `src/app` may import from anywhere below it, but should stay thin: fetch data, then render feature components.
- A feature must **not** import another feature's internals. If two features share code, move it to `components/ui`, `hooks`, or `lib`. If one feature must expose something, export it from its `index.ts` and import only from there.
- `components/ui`, `hooks`, `lib`, `config`, and `types` must never import from `features` or `app`.

## Feature module shape

```
src/features/cart/
  components/     # React components used by this feature
  hooks/
  actions.ts      # server actions
  schemas.ts      # zod schemas shared by client and server
  index.ts        # the feature's public API
```

Create only the folders you need.

## Environment variables

All env vars are declared and validated in `src/lib/env.ts` with `@t3-oss/env-nextjs` and zod.

1. Add the variable to the `server` or `client` schema (client vars must start with `NEXT_PUBLIC_`).
2. Add it to `runtimeEnv`.
3. Document it in `.env.example`.

Import `env` from `@/lib/env` rather than reading `process.env` directly. Validation runs at build time; set `SKIP_ENV_VALIDATION=1` to skip it (for example in a Docker build without secrets).

## Styling

Tailwind CSS v4 with `prettier-plugin-tailwindcss` for class ordering. Variants are built with `class-variance-authority`, and classes are merged with the `cn` helper from `src/lib/utils.ts` (`clsx` + `tailwind-merge`). Theming uses `next-themes`.

## Testing

| Layer            | Tool                             | Command     | Location                            |
| ---------------- | -------------------------------- | ----------- | ----------------------------------- |
| Unit / component | Vitest + Testing Library (jsdom) | `pnpm test` | Next to the code, as `*.test.ts(x)` |
| End-to-end       | Playwright                       | `pnpm e2e`  | `e2e/`                              |

## Build and deployment

- `pnpm build` produces a standalone server.
- The `Dockerfile` builds an image that runs it as a non-root user: `docker build -t application-tracker .`
- Health check endpoint: `GET /api/health`.
- CI (`.github/workflows/ci.yml`) runs lint, typecheck, format check, tests, and build on every PR and push to `main`.
