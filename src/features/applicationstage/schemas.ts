import * as z from "zod";

import { emptyToUndefined } from "@/lib/zod-utils";

export const searchApplicationStageSchema = z.object({
  q: z.preprocess(emptyToUndefined, z.string().trim().optional()),
});

export const createApplicationStageSchema = z.object({
  name: z.string().trim().min(2, { error: "Name must be at least 2 characters long." }).max(100),
});

export type SearchApplicationStageInput = z.infer<typeof searchApplicationStageSchema>;
export type CreateApplicationStageInput = z.infer<typeof createApplicationStageSchema>;
