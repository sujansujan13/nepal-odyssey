import { z } from "zod";
import { mongoIdSchema, slugSchema, urlPathSchema, imageUrlSchema } from "./common.validation.js";

export const blogCategoryEnum = z.enum([
  "travel_guide",
  "gear_and_prep",
  "culture_and_history",
  "tips_and_safety",
  "expedition_stories",
]);

export const blogAuthorSchema = z.object({
  name: z.string().trim().min(2).max(100),
  role: z.string().trim().min(2).max(100),
  avatarUrl: z.string().url().optional(),
});

export const createBlogSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(180),
  url: urlPathSchema.optional(),
  slug: slugSchema.optional(),
  excerpt: z.string().trim().min(20, "Excerpt must be at least 20 characters").max(400),
  content: z.string().trim().min(100, "Content must be at least 100 characters"),
  author: blogAuthorSchema,
  coverImage: imageUrlSchema,
  category: blogCategoryEnum,
  tags: z.array(z.string().trim().min(1)).default([]),
  readingTimeMinutes: z.number().int().positive().default(5),
  relatedCountryId: mongoIdSchema.optional(),
  relatedDestinationId: mongoIdSchema.optional(),
  relatedTourIds: z.array(mongoIdSchema).default([]),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
  publishedAt: z.string().optional(),
});

export const updateBlogSchema = createBlogSchema.partial();

export const blogFilterQuerySchema = z.object({
  category: blogCategoryEnum.optional(),
  country: z.string().optional(),
  destination: z.string().optional(),
  tourId: mongoIdSchema.optional(),
  tag: z.string().trim().optional(),
  search: z.string().trim().optional(),
  isFeatured: z.coerce.boolean().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(9),
  includeUnpublished: z.coerce.boolean().optional(),
});

export const batchDeleteBlogsSchema = z.object({
  ids: z.array(z.string().min(1)).min(1, "At least one blog ID must be provided"),
});

export type CreateBlogInput = z.infer<typeof createBlogSchema>;
export type UpdateBlogInput = z.infer<typeof updateBlogSchema>;
export type BlogFilterQueryInput = z.infer<typeof blogFilterQuerySchema>;
export type BatchDeleteBlogsInput = z.infer<typeof batchDeleteBlogsSchema>;
