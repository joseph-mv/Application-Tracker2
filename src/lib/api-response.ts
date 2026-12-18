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

const GENERIC_ERROR_MESSAGE = "Something went wrong. Please try again later.";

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

export function withErrorHandling<Args extends unknown[]>(
  handler: (request: Request, ...args: Args) => Promise<Response>,
): (request: Request, ...args: Args) => Promise<Response> {
  return async (request: Request, ...args: Args) => {
    try {
      return await handler(request, ...args);
    } catch (error) {
      console.error(error);

      const message =
        process.env.NODE_ENV !== "production"
          ? error instanceof Error
            ? error.message
            : String(error)
          : GENERIC_ERROR_MESSAGE;

      return apiError("INTERNAL_ERROR", message, { status: 500 });
    }
  };
}
