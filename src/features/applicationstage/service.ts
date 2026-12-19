import "server-only";

import { eq, ilike } from "drizzle-orm";

import { db } from "@/lib/db";
import { applicationStages } from "@/lib/db/schema";

import type { CreateApplicationStageInput, SearchApplicationStageInput } from "./schemas";

export class ApplicationStageConflictError extends Error {
  constructor(name: string) {
    super(`An application stage with name "${name}" already exists.`);
    this.name = "ApplicationStageConflictError";
  }
}

export interface ApplicationStageSummary {
  id: number;
  name: string;
}

export async function createApplicationStage(
  input: CreateApplicationStageInput,
  createdBy: number,
): Promise<ApplicationStageSummary> {
  const existing = await db.query.applicationStages.findFirst({
    where: eq(applicationStages.name, input.name),
    columns: { id: true },
  });

  if (existing) {
    throw new ApplicationStageConflictError(input.name);
  }

  const [created] = await db
    .insert(applicationStages)
    .values({ name: input.name, createdBy })
    .returning({ id: applicationStages.id, name: applicationStages.name });

  if (!created) {
    throw new Error("Failed to create application stage.");
  }

  return created;
}

export async function searchApplicationStages(
  input: SearchApplicationStageInput,
): Promise<ApplicationStageSummary[]> {
  return db.query.applicationStages.findMany({
    where: input.q ? ilike(applicationStages.name, `%${input.q}%`) : undefined,
    columns: { id: true, name: true },
    orderBy: (stage, { asc }) => [asc(stage.name)],
    limit: 50,
  });
}
