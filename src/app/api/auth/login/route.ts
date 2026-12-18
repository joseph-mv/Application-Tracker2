import * as z from "zod";

import { createSession, loginSchema, verifyCredentials } from "@/features/auth";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/api-response";

export const POST = withErrorHandling(async (request: Request) => {
  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid input.",
      { status: 400 },
      z.flattenError(parsed.error).fieldErrors,
    );
  }

  const user = await verifyCredentials(parsed.data);

  if (!user) {
    return apiError("INVALID_CREDENTIALS", "Invalid email or password.", { status: 401 });
  }

  await createSession(user);

  return apiSuccess({ user }, { status: 200 });
});
