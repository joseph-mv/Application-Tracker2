import * as z from "zod";

import {
  ApplicationStageConflictError,
  createApplicationStage,
  createApplicationStageSchema,
  searchApplicationStageSchema,
  searchApplicationStages,
} from "@/features/applicationstage";
import { getSession } from "@/features/auth";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/api-response";

export const GET = withErrorHandling(async (request: Request) => {
  const session = await getSession();

  if (!session) {
    return apiError("UNAUTHORIZED", "Login required.", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = searchApplicationStageSchema.safeParse({ q: searchParams.get("q") ?? "" });

  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid input.",
      { status: 400 },
      z.flattenError(parsed.error).fieldErrors,
    );
  }

  const applicationStages = await searchApplicationStages(parsed.data);
  return apiSuccess({ applicationStages });
});

export const POST = withErrorHandling(async (request: Request) => {
  const session = await getSession();

  if (!session) {
    return apiError("UNAUTHORIZED", "Login required.", { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createApplicationStageSchema.safeParse(body);

  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid input.",
      { status: 400 },
      z.flattenError(parsed.error).fieldErrors,
    );
  }

  try {
    const applicationStage = await createApplicationStage(parsed.data, session.userId);
    return apiSuccess({ applicationStage }, { status: 201 });
  } catch (error) {
    if (error instanceof ApplicationStageConflictError) {
      return apiError("APPLICATION_STAGE_CONFLICT", error.message, { status: 409 });
    }
    throw error;
  }
});
