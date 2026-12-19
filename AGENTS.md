<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## API creation rules

Every API endpoint follows the layered pattern established by `src/features/company/*` and `src/features/auth/*`. Use those as the worked reference when adding a new feature's API.

1. **Schema layer** — `src/features/<feature>/schemas.ts`
   - One zod schema per input shape (e.g. `create<Feature>Schema`, `search<Feature>Schema`).
   - Optional string fields coming from a form must be wrapped with `z.preprocess(emptyToUndefined, ...)` (from `src/lib/zod-utils.ts`), so a blank string doesn't fail `.optional()` validation. Reuse existing shared validators (e.g. `DOMAIN_REGEX`) instead of inlining new regexes.
   - Export the inferred type (`z.infer<typeof schema>`) next to each schema.

2. **Service layer** — `src/features/<feature>/service.ts`
   - Start server-only modules with `import "server-only";`.
   - Business logic (DB access via `src/lib/db`, conflict checks, etc.) lives here, never in the route handler.
   - Model conflict/business-rule failures as typed error classes (pattern: `class XConflictError extends Error`), matching `CompanyConflictError` / `EmailInUseError`.
   - If a DB query's `columns` selection already matches the public return shape, return it directly — don't add a mapping function that performs no real transformation. Only add a mapper when it does actual work (renaming/computing fields).

3. **Route handler** — `src/app/api/<path>/route.ts`
   - Wrap every exported handler (`GET`, `POST`, ...) in `withErrorHandling` from `src/lib/api-response.ts`.
   - Check auth first via `getSession()` from `src/features/auth` when the route requires it; on failure return `apiError("UNAUTHORIZED", "Login required.", { status: 401 })`.
   - Validate input with the schema's `.safeParse`; on failure return `apiError("VALIDATION_ERROR", "Invalid input.", { status: 400 }, z.flattenError(parsed.error).fieldErrors)`.
   - Catch service-layer error classes and map each to its status/code (e.g. 409 + `"<FEATURE>_CONFLICT"`); rethrow anything else so `withErrorHandling` turns it into a 500.
   - On success return `apiSuccess({...}, { status })` (201 for creates, default 200 otherwise).

4. **Feature barrel** — `src/features/<feature>/index.ts`
   - Re-export only the public surface: schemas, inferred types, service functions, and error classes. Keep internal helpers unexported.

5. **Client-side API** — `src/features/<feature>/api.ts`
   - Call endpoints through `apiRequest<T>(path, { method, body })` from `src/lib/api`, never raw `fetch`, so the shared timeout/interceptor/error-unwrapping behavior in `src/lib/api/client.ts` applies uniformly.
   - Return the unwrapped `data` shape (e.g. `.then((data) => data.user)`), not the raw success/error envelope.

6. **Postman collection** — `postman/Application-Tracker.postman_collection.json`
   - This is a single collection file covering every feature (one top-level folder per feature: `Auth`, `Companies`, `Job Posts`, ...). Do not create a separate collection file per feature.
   - Whenever a route is added, changed, or removed, update this file in the same change so it never drifts from the implemented API.
   - For each endpoint add a subfolder with one request per case the route handler actually distinguishes: success, validation error (400), not-found/conflict errors the service layer defines (404/409), and unauthorized (401) when the route checks `getSession()`.
   - Use `{{baseUrl}}` for the host and set a request `description` noting any setup a case needs (e.g. "Run 'Login - Success' first", "replace the id with one that doesn't exist").
