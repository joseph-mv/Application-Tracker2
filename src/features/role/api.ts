import { apiRequest } from "@/lib/api";

import type { CreateRoleInput, SearchRoleInput } from "./schemas";
import type { RoleSummary } from "./service";

export async function searchRoles(input: SearchRoleInput): Promise<RoleSummary[]> {
  const params = new URLSearchParams();
  if (input.q) params.set("q", input.q);

  return apiRequest<{ roles: RoleSummary[] }>(`/api/roles?${params.toString()}`).then(
    (data) => data.roles,
  );
}

export async function createRole(input: CreateRoleInput): Promise<RoleSummary> {
  return apiRequest<{ role: RoleSummary }>("/api/roles", {
    method: "POST",
    body: input,
  }).then((data) => data.role);
}
