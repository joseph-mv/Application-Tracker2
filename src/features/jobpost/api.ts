import { apiRequest } from "@/lib/api";

import type { CreateJobPostInput, SearchJobPostInput, UpdateJobPostInput } from "./schemas";
import type { JobPostSummary } from "./service";

export async function searchJobPosts(input: SearchJobPostInput): Promise<JobPostSummary[]> {
  const params = new URLSearchParams();
  if (input.q) params.set("q", input.q);
  if (input.companyId) params.set("companyId", String(input.companyId));

  return apiRequest<{ jobPosts: JobPostSummary[] }>(`/api/job-posts?${params.toString()}`).then(
    (data) => data.jobPosts,
  );
}

export async function createJobPost(input: CreateJobPostInput): Promise<JobPostSummary> {
  return apiRequest<{ jobPost: JobPostSummary }>("/api/job-posts", {
    method: "POST",
    body: input,
  }).then((data) => data.jobPost);
}

export async function getJobPost(id: number): Promise<JobPostSummary> {
  return apiRequest<{ jobPost: JobPostSummary }>(`/api/job-posts/${id}`).then(
    (data) => data.jobPost,
  );
}

export async function updateJobPost(
  id: number,
  input: UpdateJobPostInput,
): Promise<JobPostSummary> {
  return apiRequest<{ jobPost: JobPostSummary }>(`/api/job-posts/${id}`, {
    method: "PATCH",
    body: input,
  }).then((data) => data.jobPost);
}

export async function deleteJobPost(id: number): Promise<void> {
  return apiRequest<{ deleted: boolean }>(`/api/job-posts/${id}`, { method: "DELETE" }).then(
    () => undefined,
  );
}
