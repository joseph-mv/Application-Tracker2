import { apiRequest } from "@/lib/api";

import type { CreateApplicationInput, SearchApplicationInput } from "./schemas";
import type { ApplicationSummary } from "./service";

export async function searchApplications(
  input: SearchApplicationInput,
): Promise<ApplicationSummary[]> {
  const params = new URLSearchParams();
  if (input.jobPostId) params.set("jobPostId", String(input.jobPostId));
  if (input.stageId) params.set("stageId", String(input.stageId));

  return apiRequest<{ applications: ApplicationSummary[] }>(
    `/api/applications?${params.toString()}`,
  ).then((data) => data.applications);
}

export async function createApplication(
  input: CreateApplicationInput,
): Promise<ApplicationSummary> {
  return apiRequest<{ application: ApplicationSummary }>("/api/applications", {
    method: "POST",
    body: input,
  }).then((data) => data.application);
}
