import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { withErrorHandling } from "./api-response";

describe("withErrorHandling", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("passes through a successful response unchanged", async () => {
    const handler = withErrorHandling(async () => Response.json({ ok: true }, { status: 200 }));

    const response = await handler(new Request("http://localhost/api/test"));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ ok: true });
  });

  it("returns a 500 INTERNAL_ERROR envelope when the handler throws", async () => {
    const handler = withErrorHandling(async () => {
      throw new Error("boom");
    });

    const response = await handler(new Request("http://localhost/api/test"));
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("INTERNAL_ERROR");
  });
});
