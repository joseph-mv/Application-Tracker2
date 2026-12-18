// @vitest-environment node
import { SignJWT } from "jose";
import { describe, expect, it } from "vitest";

import { env } from "@/lib/env";

import { signSessionToken, verifySessionToken } from "./token";

const encodedSecret = new TextEncoder().encode(env.JWT_SECRET);

describe("signSessionToken / verifySessionToken", () => {
  it("round-trips a session payload", async () => {
    const token = await signSessionToken({ userId: 1, email: "jane@example.com" });
    await expect(verifySessionToken(token)).resolves.toEqual({
      userId: 1,
      email: "jane@example.com",
    });
  });

  it("returns null for a garbage token", async () => {
    await expect(verifySessionToken("not-a-jwt")).resolves.toBeNull();
  });

  it("returns null for a token tampered with", async () => {
    const token = await signSessionToken({ userId: 1, email: "jane@example.com" });
    const tampered = `${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`;

    await expect(verifySessionToken(tampered)).resolves.toBeNull();
  });

  it("returns null for a validly signed token with the wrong payload shape", async () => {
    const token = await new SignJWT({ role: "admin" })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(encodedSecret);

    await expect(verifySessionToken(token)).resolves.toBeNull();
  });
});
