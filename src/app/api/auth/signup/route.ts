import * as z from "zod";

import { EmailInUseError, createUser, signupSchema } from "@/features/auth";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/api-response";

export const POST = withErrorHandling(async (request: Request) => {
  const body = await request.json().catch(() => null);
  const parsed = signupSchema.safeParse(body);

  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid input.",
      { status: 400 },
      z.flattenError(parsed.error).fieldErrors,
    );
  }

  try {
    const user = await createUser(parsed.data);
    return apiSuccess({ user }, { status: 201 });
  } catch (error) {
    if (error instanceof EmailInUseError) {
      return apiError("EMAIL_IN_USE", error.message, { status: 409 });
    }
    throw error;
  }
});
