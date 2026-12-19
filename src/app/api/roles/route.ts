import * as z from "zod";

import { getSession } from "@/features/auth";
import {
  createRole,
  createRoleSchema,
  RoleConflictError,
  searchRoleSchema,
  searchRoles,
} from "@/features/role";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/api-response";

export const GET = withErrorHandling(async (request: Request) => {
  const session = await getSession();

  if (!session) {
    return apiError("UNAUTHORIZED", "Login required.", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = searchRoleSchema.safeParse({ q: searchParams.get("q") ?? "" });

  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid input.",
      { status: 400 },
      z.flattenError(parsed.error).fieldErrors,
    );
  }

  const roles = await searchRoles(parsed.data);
  return apiSuccess({ roles });
});

export const POST = withErrorHandling(async (request: Request) => {
  const session = await getSession();

  if (!session) {
    return apiError("UNAUTHORIZED", "Login required.", { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createRoleSchema.safeParse(body);

  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid input.",
      { status: 400 },
      z.flattenError(parsed.error).fieldErrors,
    );
  }

  try {
    const role = await createRole(parsed.data);
    return apiSuccess({ role }, { status: 201 });
  } catch (error) {
    if (error instanceof RoleConflictError) {
      return apiError("ROLE_CONFLICT", error.message, { status: 409 });
    }
    throw error;
  }
});
