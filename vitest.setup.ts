import "@testing-library/jest-dom/vitest";

// Fallback values so importing `@/lib/env` doesn't throw when a test touches
// it without the real environment configured (e.g. via DATABASE_URL/CI secrets).
process.env.DATABASE_URL ??= "postgresql://user:password@localhost:5432/test";
process.env.JWT_SECRET ??= "test-only-secret-do-not-use-in-production-32c";
