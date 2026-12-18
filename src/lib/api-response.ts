export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    fields?: Record<string, string[] | undefined>;
  };
}

export function apiSuccess<T>(data: T, init?: ResponseInit): Response {
  return Response.json({ success: true, data } satisfies ApiSuccess<T>, init);
}

export function apiError(
  code: string,
  message: string,
  init: ResponseInit & { status: number },
  fields?: Record<string, string[] | undefined>,
): Response {
  return Response.json(
    { success: false, error: { code, message, fields } } satisfies ApiError,
    init,
  );
}
