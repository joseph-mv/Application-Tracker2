import * as z from "zod";

const DOMAIN_REGEX = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i;

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const createCompanySchema = z.object({
  name: z.string().trim().min(2, { error: "Name must be at least 2 characters long." }),
  domain: z.preprocess(
    emptyToUndefined,
    z.string().trim().regex(DOMAIN_REGEX, { error: "Please enter a valid domain." }).optional(),
  ),
  linkedinUrl: z.preprocess(
    emptyToUndefined,
    z.url({ error: "Please enter a valid LinkedIn URL." }).trim().optional(),
  ),
});

export const searchCompanySchema = z.object({
  q: z.string().trim().min(1, { error: "Search term is required." }),
});

export type CreateCompanyInput = z.infer<typeof createCompanySchema>;
export type SearchCompanyInput = z.infer<typeof searchCompanySchema>;
