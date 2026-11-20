import { z } from "zod";
import { slugSchema } from "./common.validation.js";

export const createCountrySchema = z.object({
  name: z.string().trim().min(2, "Country name must be at least 2 characters").max(80),
  slug: slugSchema,
  code: z.string().trim().length(3, "Country code must be exactly 3 uppercase letters (ISO alpha-3)").toUpperCase(),
  tagline: z.string().trim().min(5, "Tagline must be at least 5 characters").max(200),
  overview: z.string().trim().min(20, "Overview must be at least 20 characters").max(5000),
  heroImage: z.string().url("Hero image must be a valid URL"),
  bestTimeToVisit: z.string().trim().min(3).max(200),
  visaInfo: z.string().trim().min(5).max(2000),
  currency: z.string().trim().min(1).max(50),
  languages: z.array(z.string().trim().min(1)).min(1, "At least one language must be specified"),
  isActive: z.boolean().default(true),
  order: z.number().int().nonnegative().default(0),
});

export const updateCountrySchema = createCountrySchema.partial();

export type CreateCountryInput = z.infer<typeof createCountrySchema>;
export type UpdateCountryInput = z.infer<typeof updateCountrySchema>;
