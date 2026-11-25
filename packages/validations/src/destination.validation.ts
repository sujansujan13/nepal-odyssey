import { z } from "zod";
import { slugSchema, urlPathSchema, imageUrlSchema } from "./common.validation.js";

export const createDestinationSchema = z.object({
  countryId: z
    .string()
    .trim()
    .min(1, "Please select a country")
    .regex(/^[0-9a-fA-F]{24}$/, "Please select a valid country"),
  name: z.string().trim().min(2, "Destination name must be at least 2 characters").max(100),
  url: urlPathSchema,
  slug: slugSchema,
  heroImage: imageUrlSchema,
  description: z.string().trim().min(20, "Description must be at least 20 characters").max(5000),
  content: z.string().trim().optional(),
  climateInfo: z.string().trim().max(1000).optional(),
  permitsRequired: z.array(z.string().trim().min(1)).default([]),
  bestSeasons: z.array(z.string().trim().min(1)).min(1, "Specify at least one season"),
  highlights: z.array(z.string().trim().min(1)).min(1, "Add at least one highlight"),
  isFeatured: z.boolean().default(false),
  order: z.number().int().nonnegative().default(1),
});

export const updateDestinationSchema = createDestinationSchema.partial();

export const destinationFormSchema = z.object({
  countryId: z
    .string()
    .trim()
    .min(1, "Please select a country")
    .regex(/^[0-9a-fA-F]{24}$/, "Please select a valid country"),
  name: z.string().trim().min(2, "Destination name must be at least 2 characters").max(100),
  url: urlPathSchema,
  slug: slugSchema,
  heroImage: imageUrlSchema,
  description: z.string().trim().min(20, "Description must be at least 20 characters").max(5000),
  content: z.string().trim().optional(),
  climateInfo: z.string().trim().max(1000).optional(),
  permitsRequired: z.array(z.string().trim().min(1)),
  bestSeasons: z.array(z.string().trim().min(1)).min(1, "Specify at least one season"),
  highlights: z.array(z.string().trim().min(1)).min(1, "Add at least one highlight"),
  isFeatured: z.boolean(),
  order: z.number().int().nonnegative(),
});

export type CreateDestinationInput = z.infer<typeof createDestinationSchema>;
export type UpdateDestinationInput = z.infer<typeof updateDestinationSchema>;
export type DestinationFormData = z.infer<typeof destinationFormSchema>;
