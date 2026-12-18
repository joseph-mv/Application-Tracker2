import { apiRequest } from "@/lib/api";

import type { CreateCompanyInput, SearchCompanyInput } from "./schemas";
import type { CompanySummary } from "./service";

export async function searchCompanies(input: SearchCompanyInput): Promise<CompanySummary[]> {
  const params = new URLSearchParams({ q: input.q });

  return apiRequest<{ companies: CompanySummary[] }>(`/api/companies?${params.toString()}`).then(
    (data) => data.companies,
  );
}

export async function createCompany(input: CreateCompanyInput): Promise<CompanySummary> {
  return apiRequest<{ company: CompanySummary }>("/api/companies", {
    method: "POST",
    body: input,
  }).then((data) => data.company);
}
