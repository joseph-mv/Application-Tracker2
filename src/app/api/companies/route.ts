import * as z from "zod";

import { getSession } from "@/features/auth";
import {
  CompanyConflictError,
  createCompany,
  createCompanySchema,
  searchCompanies,
  searchCompanySchema,
} from "@/features/company";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/api-response";

export const GET = withErrorHandling(async (request: Request) => {
  const session = await getSession();

  if (!session) {
    return apiError("UNAUTHORIZED", "Login required.", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = searchCompanySchema.safeParse({ q: searchParams.get("q") ?? "" });

  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid input.",
      { status: 400 },
      z.flattenError(parsed.error).fieldErrors,
    );
  }

  const companies = await searchCompanies(parsed.data);
  return apiSuccess({ companies });
});

export const POST = withErrorHandling(async (request: Request) => {
  const session = await getSession();

  if (!session) {
    return apiError("UNAUTHORIZED", "Login required.", { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createCompanySchema.safeParse(body);

  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid input.",
      { status: 400 },
      z.flattenError(parsed.error).fieldErrors,
    );
  }

  try {
    const company = await createCompany(parsed.data, session.userId);
    return apiSuccess({ company }, { status: 201 });
  } catch (error) {
    if (error instanceof CompanyConflictError) {
      return apiError("COMPANY_CONFLICT", error.message, { status: 409 });
    }
    throw error;
  }
});
