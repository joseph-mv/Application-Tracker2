import * as z from "zod";

import { getSession } from "@/features/auth";
import {
  CompanyNotFoundError,
  JobPostNotFoundError,
  RoleNotFoundError,
  deleteJobPost,
  getJobPostById,
  jobPostIdParamSchema,
  updateJobPost,
  updateJobPostSchema,
} from "@/features/jobpost";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/api-response";

async function parseId(ctx: RouteContext<"/api/job-posts/[id]">) {
  const { id } = await ctx.params;
  return jobPostIdParamSchema.safeParse({ id });
}

export const GET = withErrorHandling(
  async (_request: Request, ctx: RouteContext<"/api/job-posts/[id]">) => {
    const session = await getSession();

    if (!session) {
      return apiError("UNAUTHORIZED", "Login required.", { status: 401 });
    }

    const parsedId = await parseId(ctx);

    if (!parsedId.success) {
      return apiError(
        "VALIDATION_ERROR",
        "Invalid input.",
        { status: 400 },
        z.flattenError(parsedId.error).fieldErrors,
      );
    }

    try {
      const jobPost = await getJobPostById(parsedId.data.id);
      return apiSuccess({ jobPost });
    } catch (error) {
      if (error instanceof JobPostNotFoundError) {
        return apiError("JOB_POST_NOT_FOUND", error.message, { status: 404 });
      }
      throw error;
    }
  },
);

export const PATCH = withErrorHandling(
  async (request: Request, ctx: RouteContext<"/api/job-posts/[id]">) => {
    const session = await getSession();

    if (!session) {
      return apiError("UNAUTHORIZED", "Login required.", { status: 401 });
    }

    const parsedId = await parseId(ctx);

    if (!parsedId.success) {
      return apiError(
        "VALIDATION_ERROR",
        "Invalid input.",
        { status: 400 },
        z.flattenError(parsedId.error).fieldErrors,
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = updateJobPostSchema.safeParse(body);

    if (!parsed.success) {
      return apiError(
        "VALIDATION_ERROR",
        "Invalid input.",
        { status: 400 },
        z.flattenError(parsed.error).fieldErrors,
      );
    }

    try {
      const jobPost = await updateJobPost(parsedId.data.id, parsed.data);
      return apiSuccess({ jobPost });
    } catch (error) {
      if (error instanceof JobPostNotFoundError) {
        return apiError("JOB_POST_NOT_FOUND", error.message, { status: 404 });
      }
      if (error instanceof CompanyNotFoundError) {
        return apiError("COMPANY_NOT_FOUND", error.message, { status: 404 });
      }
      if (error instanceof RoleNotFoundError) {
        return apiError("ROLE_NOT_FOUND", error.message, { status: 404 });
      }
      throw error;
    }
  },
);

export const DELETE = withErrorHandling(
  async (_request: Request, ctx: RouteContext<"/api/job-posts/[id]">) => {
    const session = await getSession();

    if (!session) {
      return apiError("UNAUTHORIZED", "Login required.", { status: 401 });
    }

    const parsedId = await parseId(ctx);

    if (!parsedId.success) {
      return apiError(
        "VALIDATION_ERROR",
        "Invalid input.",
        { status: 400 },
        z.flattenError(parsedId.error).fieldErrors,
      );
    }

    try {
      await deleteJobPost(parsedId.data.id);
      return apiSuccess({ deleted: true });
    } catch (error) {
      if (error instanceof JobPostNotFoundError) {
        return apiError("JOB_POST_NOT_FOUND", error.message, { status: 404 });
      }
      throw error;
    }
  },
);
