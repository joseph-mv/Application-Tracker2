import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword } from "./password";

describe("hashPassword / verifyPassword", () => {
  it("produces a hash that verifies against the original password", async () => {
    const hashed = await hashPassword("correct-horse-battery-staple");
    await expect(verifyPassword(hashed, "correct-horse-battery-staple")).resolves.toBe(true);
  });

  it("fails to verify against the wrong password", async () => {
    const hashed = await hashPassword("correct-horse-battery-staple");
    await expect(verifyPassword(hashed, "wrong-password")).resolves.toBe(false);
  });
});
