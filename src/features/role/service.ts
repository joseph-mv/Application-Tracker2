import "server-only";

import { eq, ilike } from "drizzle-orm";

import { db } from "@/lib/db";
import { roles } from "@/lib/db/schema";

import type { CreateRoleInput, SearchRoleInput } from "./schemas";

export class RoleConflictError extends Error {
  constructor(name: string) {
    super(`A role with name "${name}" already exists.`);
    this.name = "RoleConflictError";
  }
}

export interface RoleSummary {
  id: number;
  name: string;
}

export async function createRole(input: CreateRoleInput): Promise<RoleSummary> {
  const existing = await db.query.roles.findFirst({
    where: eq(roles.name, input.name),
    columns: { id: true },
  });

  if (existing) {
    throw new RoleConflictError(input.name);
  }

  const [created] = await db
    .insert(roles)
    .values({ name: input.name })
    .returning({ id: roles.id, name: roles.name });

  if (!created) {
    throw new Error("Failed to create role.");
  }

  return created;
}

export async function searchRoles(input: SearchRoleInput): Promise<RoleSummary[]> {
  const results = await db.query.roles.findMany({
    where: input.q ? ilike(roles.name, `%${input.q}%`) : undefined,
    columns: { id: true, name: true },
    orderBy: (role, { asc }) => [asc(role.name)],
    limit: 50,
  });

  return results;
}
