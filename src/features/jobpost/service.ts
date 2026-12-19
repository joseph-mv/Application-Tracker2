import "server-only";

import { and, eq, ilike } from "drizzle-orm";

import { db } from "@/lib/db";
import { companies, jobPosts, roles } from "@/lib/db/schema";

import type { CreateJobPostInput, SearchJobPostInput, UpdateJobPostInput } from "./schemas";

export class JobPostNotFoundError extends Error {
  constructor(id: number) {
    super(`No job post found with id "${id}".`);
    this.name = "JobPostNotFoundError";
  }
}

export class CompanyNotFoundError extends Error {
  constructor(companyId: number) {
    super(`No company found with id "${companyId}".`);
    this.name = "CompanyNotFoundError";
  }
}

export class RoleNotFoundError extends Error {
  constructor(roleId: number) {
    super(`No role found with id "${roleId}".`);
    this.name = "RoleNotFoundError";
  }
}

export interface JobPostSummary {
  id: number;
  title: string;
  companyId: number;
  jobDescription: string;
  roleId: number;
  link: string | null;
  country: string | null;
  expiryAt: Date | null;
}

const jobPostColumns = {
  id: true,
  title: true,
  companyId: true,
  jobDescription: true,
  roleId: true,
  link: true,
  country: true,
  expiryAt: true,
} as const;

const jobPostReturningColumns = {
  id: jobPosts.id,
  title: jobPosts.title,
  companyId: jobPosts.companyId,
  jobDescription: jobPosts.jobDescription,
  roleId: jobPosts.roleId,
  link: jobPosts.link,
  country: jobPosts.country,
  expiryAt: jobPosts.expiryAt,
} as const;

async function assertCompanyExists(companyId: number): Promise<void> {
  const company = await db.query.companies.findFirst({
    where: and(eq(companies.id, companyId), eq(companies.isDeleted, false)),
    columns: { id: true },
  });

  if (!company) {
    throw new CompanyNotFoundError(companyId);
  }
}

async function assertRoleExists(roleId: number): Promise<void> {
  const role = await db.query.roles.findFirst({
    where: eq(roles.id, roleId),
    columns: { id: true },
  });

  if (!role) {
    throw new RoleNotFoundError(roleId);
  }
}

export async function createJobPost(input: CreateJobPostInput): Promise<JobPostSummary> {
  await assertCompanyExists(input.companyId);
  await assertRoleExists(input.roleId);

  const [created] = await db
    .insert(jobPosts)
    .values({
      title: input.title,
      companyId: input.companyId,
      jobDescription: input.jobDescription,
      roleId: input.roleId,
      link: input.link,
      country: input.country,
      expiryAt: input.expiryAt,
    })
    .returning(jobPostReturningColumns);

  if (!created) {
    throw new Error("Failed to create job post.");
  }

  return created;
}

export async function getJobPostById(id: number): Promise<JobPostSummary> {
  const jobPost = await db.query.jobPosts.findFirst({
    where: and(eq(jobPosts.id, id), eq(jobPosts.isDeleted, false)),
    columns: jobPostColumns,
  });

  if (!jobPost) {
    throw new JobPostNotFoundError(id);
  }

  return jobPost;
}

export async function searchJobPosts(input: SearchJobPostInput): Promise<JobPostSummary[]> {
  const conditions = [eq(jobPosts.isDeleted, false)];

  if (input.q) {
    conditions.push(ilike(jobPosts.title, `%${input.q}%`));
  }

  if (input.companyId) {
    conditions.push(eq(jobPosts.companyId, input.companyId));
  }

  const results = await db.query.jobPosts.findMany({
    where: and(...conditions),
    columns: jobPostColumns,
    orderBy: (jobPost, { desc }) => [desc(jobPost.createdAt)],
    limit: 20,
  });

  return results;
}

export async function updateJobPost(
  id: number,
  input: UpdateJobPostInput,
): Promise<JobPostSummary> {
  await getJobPostById(id);

  if (input.companyId) {
    await assertCompanyExists(input.companyId);
  }

  if (input.roleId) {
    await assertRoleExists(input.roleId);
  }

  const [updated] = await db
    .update(jobPosts)
    .set(input)
    .where(and(eq(jobPosts.id, id), eq(jobPosts.isDeleted, false)))
    .returning(jobPostReturningColumns);

  if (!updated) {
    throw new JobPostNotFoundError(id);
  }

  return updated;
}

export async function deleteJobPost(id: number): Promise<void> {
  const [deleted] = await db
    .update(jobPosts)
    .set({ isDeleted: true })
    .where(and(eq(jobPosts.id, id), eq(jobPosts.isDeleted, false)))
    .returning({ id: jobPosts.id });

  if (!deleted) {
    throw new JobPostNotFoundError(id);
  }
}
