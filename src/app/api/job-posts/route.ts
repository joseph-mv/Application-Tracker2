import * as z from "zod";

import { getSession } from "@/features/auth";
import {
  CompanyNotFoundError,
  RoleNotFoundError,
  createJobPost,
  createJobPostSchema,
  searchJobPostSchema,
  searchJobPosts,
} from "@/features/jobpost";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/api-response";

export const GET = withErrorHandling(async (request: Request) => {
  const session = await getSession();

  if (!session) {
    return apiError("UNAUTHORIZED", "Login required.", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = searchJobPostSchema.safeParse({
    q: searchParams.get("q") ?? "",
    companyId: searchParams.get("companyId") ?? "",
  });

  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid input.",
      { status: 400 },
      z.flattenError(parsed.error).fieldErrors,
    );
  }

  const jobPosts = await searchJobPosts(parsed.data);
  return apiSuccess({ jobPosts });
});

export const POST = withErrorHandling(async (request: Request) => {
  const session = await getSession();

  if (!session) {
    return apiError("UNAUTHORIZED", "Login required.", { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createJobPostSchema.safeParse(body);

  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid input.",
      { status: 400 },
      z.flattenError(parsed.error).fieldErrors,
    );
  }

  try {
    const jobPost = await createJobPost(parsed.data);
    return apiSuccess({ jobPost }, { status: 201 });
  } catch (error) {
    if (error instanceof CompanyNotFoundError) {
      return apiError("COMPANY_NOT_FOUND", error.message, { status: 404 });
    }
    if (error instanceof RoleNotFoundError) {
      return apiError("ROLE_NOT_FOUND", error.message, { status: 404 });
    }
    throw error;
  }
});
