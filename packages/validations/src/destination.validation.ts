import { z } from "zod";
import { mongoIdSchema, slugSchema, urlPathSchema, imageUrlSchema } from "./common.validation.js";

export const createDestinationSchema = z.object({
  countryId: mongoIdSchema,
  name: z.string().trim().min(2, "Destination name must be at least 2 characters").max(100),
  url: urlPathSchema.optional(),
  slug: slugSchema.optional(),
  heroImage: imageUrlSchema,
  description: z.string().trim().min(20, "Description must be at least 20 characters").max(5000),
  climateInfo: z.string().trim().max(1000).optional(),
  permitsRequired: z.array(z.string().trim().min(1)).default([]),
  bestSeasons: z.array(z.string().trim().min(1)).min(1, "Specify at least one season"),
  highlights: z.array(z.string().trim().min(1)).min(1, "Add at least one highlight"),
  isFeatured: z.boolean().default(false),
  order: z.number().int().nonnegative().default(0),
});

export const updateDestinationSchema = createDestinationSchema.partial();

export type CreateDestinationInput = z.infer<typeof createDestinationSchema>;
export type UpdateDestinationInput = z.infer<typeof updateDestinationSchema>;
