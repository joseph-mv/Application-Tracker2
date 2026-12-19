import * as z from "zod";

import { emptyToUndefined } from "@/lib/zod-utils";

export const createApplicationSchema = z.object({
  jobPostId: z.coerce.number().int().positive({ error: "A valid job post is required." }),
  currentStageId: z.coerce.number().int().positive({ error: "A valid stage is required." }),
  link: z.preprocess(
    emptyToUndefined,
    z.url({ error: "Please enter a valid URL." }).trim().optional(),
  ),
});

export const searchApplicationSchema = z.object({
  jobPostId: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().positive({ error: "A valid job post is required." }).optional(),
  ),
  stageId: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().positive({ error: "A valid stage is required." }).optional(),
  ),
});

export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;
export type SearchApplicationInput = z.infer<typeof searchApplicationSchema>;
