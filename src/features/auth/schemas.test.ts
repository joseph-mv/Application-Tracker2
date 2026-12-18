import { describe, expect, it } from "vitest";

import { loginSchema, signupSchema } from "./schemas";

describe("signupSchema", () => {
  it("accepts a valid signup payload", () => {
    const result = signupSchema.safeParse({
      name: "Ada Lovelace",
      email: "ada@example.com",
      password: "Str0ng!Pass",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a short name", () => {
    const result = signupSchema.safeParse({
      name: "A",
      email: "ada@example.com",
      password: "Str0ng!Pass",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = signupSchema.safeParse({
      name: "Ada Lovelace",
      email: "not-an-email",
      password: "Str0ng!Pass",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a password missing complexity requirements", () => {
    const result = signupSchema.safeParse({
      name: "Ada Lovelace",
      email: "ada@example.com",
      password: "alllowercase",
    });
    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("accepts a valid login payload", () => {
    const result = loginSchema.safeParse({
      email: "ada@example.com",
      password: "anything",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an empty password", () => {
    const result = loginSchema.safeParse({
      email: "ada@example.com",
      password: "",
    });
    expect(result.success).toBe(false);
  });
});
