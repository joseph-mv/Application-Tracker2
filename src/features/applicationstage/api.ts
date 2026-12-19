import { apiRequest } from "@/lib/api";

import type { CreateApplicationStageInput, SearchApplicationStageInput } from "./schemas";
import type { ApplicationStageSummary } from "./service";

export async function searchApplicationStages(
  input: SearchApplicationStageInput,
): Promise<ApplicationStageSummary[]> {
  const params = new URLSearchParams();
  if (input.q) params.set("q", input.q);

  return apiRequest<{ applicationStages: ApplicationStageSummary[] }>(
    `/api/application-stages?${params.toString()}`,
  ).then((data) => data.applicationStages);
}

export async function createApplicationStage(
  input: CreateApplicationStageInput,
): Promise<ApplicationStageSummary> {
  return apiRequest<{ applicationStage: ApplicationStageSummary }>("/api/application-stages", {
    method: "POST",
    body: input,
  }).then((data) => data.applicationStage);
}
