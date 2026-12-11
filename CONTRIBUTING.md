# Contributing

## Setup

Requirements: Node >= 22 (see `.nvmrc`) and pnpm 10.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

`pnpm install` also runs `husky` (via the `prepare` script) to install the git hooks.

Before writing code, read [docs/architecture.md](docs/architecture.md) for the folder layout and import rules, and [AGENTS.md](AGENTS.md) for the note about this project's Next.js version.

## Workflow

1. Branch from `main` (`feat/...`, `fix/...`, `chore/...`).
2. Make focused changes, with tests for new behavior.
3. Run the checks below locally.
4. Open a pull request against `main`.

## Checks

These are the same checks CI runs:

```bash
pnpm lint
pnpm typecheck
pnpm format:check
pnpm test
pnpm build
```

Run `pnpm format` to fix formatting and `pnpm e2e` for Playwright tests. E2E tests are not part of CI.

## Pre-commit hook

Husky runs `lint-staged` on every commit (`.husky/pre-commit`). On staged files it runs:

- `*.{ts,tsx,js,mjs}`: `eslint --fix`, then `prettier --write`
- `*.{json,md,css,yml}`: `prettier --write`

If the hook fails, fix the reported problem and commit again. Do not bypass it with `--no-verify`.

## Conventions

- TypeScript is strict; avoid `any`.
- Don't import one feature's internals from another feature.
- Add new environment variables to `src/lib/env.ts` and `.env.example`.
- Keep `src/app` thin; put domain logic in `src/features/<name>`.
- Write commit messages in the imperative mood (`Add cart totals`), with a short summary line and details in the body if needed.
