import type { ApiError, ApiSuccess } from "@/lib/api-response";

import { ApiNetworkError, ApiRequestError } from "./errors";

const DEFAULT_TIMEOUT_MS = 10_000;

export interface ApiRequestOptions {
  method?: string;
  body?: unknown;
  headers?: HeadersInit;
  timeoutMs?: number;
}

type RequestInterceptor = (request: { path: string; init: RequestInit }) => void;
type ResponseInterceptor = (response: Response, path: string) => void;
type ErrorInterceptor = (error: ApiRequestError | ApiNetworkError, path: string) => void;

const requestInterceptors = new Set<RequestInterceptor>();
const responseInterceptors = new Set<ResponseInterceptor>();
const errorInterceptors = new Set<ErrorInterceptor>();

function registerInterceptor<T>(set: Set<T>, interceptor: T): () => void {
  set.add(interceptor);
  return () => set.delete(interceptor);
}

export function addRequestInterceptor(interceptor: RequestInterceptor): () => void {
  return registerInterceptor(requestInterceptors, interceptor);
}

export function addResponseInterceptor(interceptor: ResponseInterceptor): () => void {
  return registerInterceptor(responseInterceptors, interceptor);
}

export function addErrorInterceptor(interceptor: ErrorInterceptor): () => void {
  return registerInterceptor(errorInterceptors, interceptor);
}

// Default: bounce the browser to /login on any 401, so features built on top
// of this client get an authenticated-session guard for free.
addResponseInterceptor((response) => {
  if (
    response.status === 401 &&
    typeof window !== "undefined" &&
    window.location.pathname !== "/login"
  ) {
    // Full reload (not router.push): this runs outside the React tree and
    // intentionally drops all in-memory client state along with the session.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
  }
});

function isApiEnvelope(value: unknown): value is ApiSuccess<unknown> | ApiError {
  return typeof value === "object" && value !== null && "success" in value;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { method = "GET", body, headers, timeoutMs = DEFAULT_TIMEOUT_MS } = options;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  const init: RequestInit = {
    method,
    headers: { "Content-Type": "application/json", Accept: "application/json", ...headers },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: controller.signal,
  };

  for (const intercept of requestInterceptors) {
    intercept({ path, init });
  }

  let response: Response;
  try {
    response = await fetch(path, init);
  } catch {
    clearTimeout(timeout);
    const error = new ApiNetworkError(
      controller.signal.aborted ? "Request timed out. Please try again." : undefined,
    );
    for (const intercept of errorInterceptors) intercept(error, path);
    throw error;
  }
  clearTimeout(timeout);

  for (const intercept of responseInterceptors) {
    intercept(response, path);
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!isApiEnvelope(payload)) {
    const error = new ApiNetworkError("Received an unexpected response from the server.");
    for (const intercept of errorInterceptors) intercept(error, path);
    throw error;
  }

  if (!payload.success) {
    const error = new ApiRequestError(
      payload.error.code,
      payload.error.message,
      response.status,
      payload.error.fields,
    );
    for (const intercept of errorInterceptors) intercept(error, path);
    throw error;
  }

  return payload.data as T;
}
