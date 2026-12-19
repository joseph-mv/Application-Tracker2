import * as z from "zod";

import { emptyToUndefined } from "@/lib/zod-utils";

export const searchRoleSchema = z.object({
  q: z.preprocess(emptyToUndefined, z.string().trim().optional()),
});

export const createRoleSchema = z.object({
  name: z.string().trim().min(2, { error: "Name must be at least 2 characters long." }).max(100),
});

export type SearchRoleInput = z.infer<typeof searchRoleSchema>;
export type CreateRoleInput = z.infer<typeof createRoleSchema>;
