import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { apiRequest } from "./client";
import { ApiNetworkError, ApiRequestError } from "./errors";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("apiRequest", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("resolves with the data on a successful response", async () => {
    vi.mocked(fetch).mockResolvedValue(jsonResponse({ success: true, data: { id: 1 } }));

    await expect(apiRequest("/api/thing")).resolves.toEqual({ id: 1 });
  });

  it("throws ApiRequestError with the code/fields on a failed response", async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid input.",
            fields: { email: ["Please enter a valid email."] },
          },
        },
        400,
      ),
    );

    const error = await apiRequest("/api/thing").catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiRequestError);
    expect(error).toMatchObject({
      code: "VALIDATION_ERROR",
      message: "Invalid input.",
      status: 400,
      fields: { email: ["Please enter a valid email."] },
    });
  });

  it("throws ApiNetworkError when the request itself fails", async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError("fetch failed"));

    await expect(apiRequest("/api/thing")).rejects.toBeInstanceOf(ApiNetworkError);
  });

  it("throws ApiNetworkError on a malformed response body", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response("not json", { status: 200 }));

    await expect(apiRequest("/api/thing")).rejects.toBeInstanceOf(ApiNetworkError);
  });

  it("redirects to /login on a 401 response", async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse({ success: false, error: { code: "UNAUTHORIZED", message: "Nope." } }, 401),
    );
    const assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, pathname: "/dashboard", assign });

    await apiRequest("/api/thing").catch(() => undefined);

    expect(assign).toHaveBeenCalledWith("/login");
  });

  it("does not redirect again when already on /login", async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse({ success: false, error: { code: "UNAUTHORIZED", message: "Nope." } }, 401),
    );
    const assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, pathname: "/login", assign });

    await apiRequest("/api/thing").catch(() => undefined);

    expect(assign).not.toHaveBeenCalled();
  });
});
