import "server-only";

import { and, desc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  applicationStageHistories,
  applicationStages,
  applications,
  companies,
  jobPosts,
} from "@/lib/db/schema";

import type { CreateApplicationInput, SearchApplicationInput } from "./schemas";

export class ApplicationConflictError extends Error {
  constructor(jobPostId: number) {
    super(`You have already applied to job post "${jobPostId}".`);
    this.name = "ApplicationConflictError";
  }
}

export class ApplicationJobPostNotFoundError extends Error {
  constructor(jobPostId: number) {
    super(`No job post found with id "${jobPostId}".`);
    this.name = "ApplicationJobPostNotFoundError";
  }
}

export class ApplicationStageNotFoundError extends Error {
  constructor(stageId: number) {
    super(`No application stage found with id "${stageId}".`);
    this.name = "ApplicationStageNotFoundError";
  }
}

export interface ApplicationSummary {
  id: number;
  jobPostId: number;
  jobPostTitle: string;
  companyId: number;
  companyName: string;
  link: string | null;
  currentStageId: number;
  currentStageName: string;
  createdAt: Date;
}

const applicationSummaryColumns = {
  id: applications.id,
  jobPostId: applications.jobPostId,
  jobPostTitle: jobPosts.title,
  companyId: jobPosts.companyId,
  companyName: companies.name,
  link: applications.link,
  currentStageId: applications.currentStageId,
  currentStageName: applicationStages.name,
  createdAt: applications.createdAt,
} as const;

export async function createApplication(
  input: CreateApplicationInput,
  userId: number,
): Promise<ApplicationSummary> {
  const jobPost = await db.query.jobPosts.findFirst({
    where: and(eq(jobPosts.id, input.jobPostId), eq(jobPosts.isDeleted, false)),
    columns: { id: true },
  });

  if (!jobPost) {
    throw new ApplicationJobPostNotFoundError(input.jobPostId);
  }

  const stage = await db.query.applicationStages.findFirst({
    where: eq(applicationStages.id, input.currentStageId),
    columns: { id: true },
  });

  if (!stage) {
    throw new ApplicationStageNotFoundError(input.currentStageId);
  }

  const existing = await db.query.applications.findFirst({
    where: and(
      eq(applications.userId, userId),
      eq(applications.jobPostId, input.jobPostId),
      eq(applications.isDeleted, false),
    ),
    columns: { id: true },
  });

  if (existing) {
    throw new ApplicationConflictError(input.jobPostId);
  }

  // The application and its first stage-history row must be created together.
  const createdId = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(applications)
      .values({
        userId,
        jobPostId: input.jobPostId,
        link: input.link,
        currentStageId: input.currentStageId,
      })
      .returning({ id: applications.id });

    if (!created) {
      throw new Error("Failed to create application.");
    }

    await tx.insert(applicationStageHistories).values({
      applicationId: created.id,
      fromStageId: null,
      toStageId: input.currentStageId,
      changedBy: userId,
    });

    return created.id;
  });

  return getApplicationById(createdId, userId);
}

export async function getApplicationById(id: number, userId: number): Promise<ApplicationSummary> {
  const [application] = await db
    .select(applicationSummaryColumns)
    .from(applications)
    .innerJoin(jobPosts, eq(applications.jobPostId, jobPosts.id))
    .innerJoin(companies, eq(jobPosts.companyId, companies.id))
    .innerJoin(applicationStages, eq(applications.currentStageId, applicationStages.id))
    .where(
      and(
        eq(applications.id, id),
        eq(applications.userId, userId),
        eq(applications.isDeleted, false),
      ),
    );

  if (!application) {
    throw new Error(`Application "${id}" could not be loaded.`);
  }

  return application;
}

export async function searchApplications(
  input: SearchApplicationInput,
  userId: number,
): Promise<ApplicationSummary[]> {
  const conditions = [eq(applications.userId, userId), eq(applications.isDeleted, false)];

  if (input.jobPostId) {
    conditions.push(eq(applications.jobPostId, input.jobPostId));
  }

  if (input.stageId) {
    conditions.push(eq(applications.currentStageId, input.stageId));
  }

  return db
    .select(applicationSummaryColumns)
    .from(applications)
    .innerJoin(jobPosts, eq(applications.jobPostId, jobPosts.id))
    .innerJoin(companies, eq(jobPosts.companyId, companies.id))
    .innerJoin(applicationStages, eq(applications.currentStageId, applicationStages.id))
    .where(and(...conditions))
    .orderBy(desc(applications.createdAt))
    .limit(50);
}
