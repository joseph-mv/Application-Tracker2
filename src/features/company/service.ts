import "server-only";

import { and, eq, ilike, or } from "drizzle-orm";

import { db } from "@/lib/db";
import { companies } from "@/lib/db/schema";

import type { CreateCompanyInput, SearchCompanyInput } from "./schemas";

export class CompanyConflictError extends Error {
  constructor(field: "domain" | "linkedinUrl", value: string) {
    super(
      `A company with ${field === "domain" ? "domain" : "LinkedIn URL"} "${value}" already exists.`,
    );
    this.name = "CompanyConflictError";
  }
}

export interface CompanySummary {
  id: number;
  name: string;
  domain: string | null;
  linkedinUrl: string | null;
}

function toCompanySummary(company: {
  id: number;
  name: string;
  domain: string | null;
  linkedinUrl: string | null;
}): CompanySummary {
  return {
    id: company.id,
    name: company.name,
    domain: company.domain,
    linkedinUrl: company.linkedinUrl,
  };
}

export async function createCompany(
  input: CreateCompanyInput,
  createdBy: number,
): Promise<CompanySummary> {
  if (input.domain || input.linkedinUrl) {
    const conditions = [
      input.domain ? eq(companies.domain, input.domain) : undefined,
      input.linkedinUrl ? eq(companies.linkedinUrl, input.linkedinUrl) : undefined,
    ].filter(Boolean);

    const existing = conditions.length
      ? await db.query.companies.findFirst({
          where: and(eq(companies.isDeleted, false), or(...conditions)),
          columns: {
            domain: true,
            linkedinUrl: true,
          },
        })
      : undefined;

    if (existing) {
      if (input.domain && existing.domain === input.domain) {
        throw new CompanyConflictError("domain", input.domain);
      }
      throw new CompanyConflictError("linkedinUrl", input.linkedinUrl!);
    }
  }

  const [created] = await db
    .insert(companies)
    .values({
      name: input.name,
      domain: input.domain,
      linkedinUrl: input.linkedinUrl,
      createdBy,
    })
    .returning({
      id: companies.id,
      name: companies.name,
      domain: companies.domain,
      linkedinUrl: companies.linkedinUrl,
    });

  if (!created) {
    throw new Error("Failed to create company.");
  }

  return toCompanySummary(created);
}

export async function searchCompanies(input: SearchCompanyInput): Promise<CompanySummary[]> {
  const results = await db.query.companies.findMany({
    where: and(eq(companies.isDeleted, false), ilike(companies.name, `%${input.q}%`)),
    columns: { id: true, name: true, domain: true, linkedinUrl: true },
    orderBy: (company, { asc }) => [asc(company.name)],
    limit: 20,
  });

  return results.map(toCompanySummary);
}
