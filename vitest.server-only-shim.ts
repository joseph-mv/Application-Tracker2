// Next.js resolves the `server-only` package to a no-op via the
// `react-server` export condition during its own build. Vitest doesn't set
// that condition, so tests get the real package, which throws on import.
// This shim stands in for it so server-only modules stay testable.
export {};
