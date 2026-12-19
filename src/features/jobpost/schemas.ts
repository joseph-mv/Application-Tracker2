import * as z from "zod";

import { emptyToUndefined } from "@/lib/zod-utils";

export const createJobPostSchema = z.object({
  title: z.string().trim().min(2, { error: "Title must be at least 2 characters long." }),
  companyId: z.coerce.number().int().positive({ error: "A valid company is required." }),
  jobDescription: z
    .string()
    .trim()
    .min(10, { error: "Job description must be at least 10 characters long." }),
  roleId: z.coerce.number().int().positive({ error: "A valid role is required." }),
  link: z.preprocess(
    emptyToUndefined,
    z.url({ error: "Please enter a valid URL." }).trim().optional(),
  ),
  country: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  expiryAt: z.preprocess(
    emptyToUndefined,
    z.coerce.date({ error: "Please enter a valid date." }).optional(),
  ),
});

export const updateJobPostSchema = createJobPostSchema.partial();

export const searchJobPostSchema = z.object({
  q: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  companyId: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().positive({ error: "A valid company is required." }).optional(),
  ),
});

export const jobPostIdParamSchema = z.object({
  id: z.coerce.number().int().positive({ error: "A valid job post id is required." }),
});

export type CreateJobPostInput = z.infer<typeof createJobPostSchema>;
export type UpdateJobPostInput = z.infer<typeof updateJobPostSchema>;
export type SearchJobPostInput = z.infer<typeof searchJobPostSchema>;
export type JobPostIdParam = z.infer<typeof jobPostIdParamSchema>;
