import * as z from "zod";

import {
  ApplicationConflictError,
  ApplicationJobPostNotFoundError,
  ApplicationStageNotFoundError,
  createApplication,
  createApplicationSchema,
  searchApplicationSchema,
  searchApplications,
} from "@/features/application";
import { getSession } from "@/features/auth";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/api-response";

export const GET = withErrorHandling(async (request: Request) => {
  const session = await getSession();

  if (!session) {
    return apiError("UNAUTHORIZED", "Login required.", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = searchApplicationSchema.safeParse({
    jobPostId: searchParams.get("jobPostId") ?? "",
    stageId: searchParams.get("stageId") ?? "",
  });

  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid input.",
      { status: 400 },
      z.flattenError(parsed.error).fieldErrors,
    );
  }

  const applications = await searchApplications(parsed.data, session.userId);
  return apiSuccess({ applications });
});

export const POST = withErrorHandling(async (request: Request) => {
  const session = await getSession();

  if (!session) {
    return apiError("UNAUTHORIZED", "Login required.", { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createApplicationSchema.safeParse(body);

  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid input.",
      { status: 400 },
      z.flattenError(parsed.error).fieldErrors,
    );
  }

  try {
    const application = await createApplication(parsed.data, session.userId);
    return apiSuccess({ application }, { status: 201 });
  } catch (error) {
    if (error instanceof ApplicationJobPostNotFoundError) {
      return apiError("JOB_POST_NOT_FOUND", error.message, { status: 404 });
    }
    if (error instanceof ApplicationStageNotFoundError) {
      return apiError("APPLICATION_STAGE_NOT_FOUND", error.message, { status: 404 });
    }
    if (error instanceof ApplicationConflictError) {
      return apiError("APPLICATION_CONFLICT", error.message, { status: 409 });
    }
    throw error;
  }
});
