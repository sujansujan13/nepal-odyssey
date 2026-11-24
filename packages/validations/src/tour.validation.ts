import { z } from "zod";
import { mongoIdSchema, slugSchema, urlPathSchema, imageUrlSchema } from "./common.validation.js";

export const tourDifficultyEnum = z.enum([
  "easy",
  "moderate",
  "challenging",
  "strenuous",
  "extreme",
]);

export const activityTypeEnum = z.enum([
  "trekking",
  "peak_climbing",
  "expedition",
  "cultural_tour",
  "wildlife_safari",
  "helicopter_tour",
]);

export const accommodationTypeEnum = z.enum([
  "teahouse",
  "camping",
  "hotel_lodge",
  "luxury_resort",
]);

export const itineraryDaySchema = z.object({
  dayNumber: z.number().int().positive("Day number must be at least 1"),
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(150),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(3000),
  elevationMeters: z.number().int().nonnegative().optional(),
  distanceKm: z.number().nonnegative().optional(),
  walkingHours: z.number().nonnegative().optional(),
  accommodation: z.string().trim().optional(),
  meals: z.array(z.string().trim()).optional(),
});

export const tourDepartureSchema = z.object({
  id: z.string().optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Start date must be in YYYY-MM-DD format"),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "End date must be in YYYY-MM-DD format"),
  totalSeats: z.number().int().positive().default(12),
  bookedSeats: z.number().int().nonnegative().default(0),
  priceOverrideUsd: z.number().positive().optional(),
  status: z.enum(["guaranteed", "filling_fast", "closed"]).default("guaranteed"),
});

export const tourFaqSchema = z.object({
  question: z.string().trim().min(5).max(200),
  answer: z.string().trim().min(10).max(1000),
});

export const createTourSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(150),
  url: urlPathSchema.optional(),
  slug: slugSchema.optional(),
  countryId: mongoIdSchema,
  destinationId: mongoIdSchema,
  activityType: activityTypeEnum,
  difficulty: tourDifficultyEnum,
  durationDays: z.number().int().positive("Duration must be at least 1 day").max(90),
  maxAltitudeMeters: z.number().int().nonnegative("Max altitude must be 0 or higher"),
  basePriceUsd: z.number().positive("Price must be a positive number"),
  groupSizeMin: z.number().int().positive().default(1),
  groupSizeMax: z.number().int().positive().default(14),
  startingPoint: z.string().trim().min(2).max(100),
  endingPoint: z.string().trim().min(2).max(100),
  bestSeasons: z.array(z.string().trim().min(1)).min(1, "Specify at least one season"),
  coverImage: imageUrlSchema,
  thumbnailImage: imageUrlSchema.optional(),
  galleryImages: z.array(imageUrlSchema).default([]),
  overview: z.string().trim().min(30, "Overview must be at least 30 characters").max(5000),
  highlights: z.array(z.string().trim().min(1)).min(1, "Include at least one highlight"),
  itinerary: z.array(itineraryDaySchema).min(1, "Tour must include at least one itinerary day"),
  included: z.array(z.string().trim().min(1)).min(1, "Include at least one included item"),
  excluded: z.array(z.string().trim().min(1)).min(1, "Include at least one excluded item"),
  packingList: z.array(z.string().trim().min(1)).optional(),
  faqs: z.array(tourFaqSchema).optional(),
  departures: z.array(tourDepartureSchema).optional(),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
});

export const updateTourSchema = createTourSchema.partial();

export const tourFilterQuerySchema = z.object({
  country: z.string().optional(),
  destination: z.string().optional(),
  activity: activityTypeEnum.optional(),
  difficulty: tourDifficultyEnum.optional(),
  minPrice: z.coerce.number().positive().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  minDays: z.coerce.number().int().positive().optional(),
  maxDays: z.coerce.number().int().positive().optional(),
  maxAltitude: z.coerce.number().int().positive().optional(),
  search: z.string().trim().optional(),
  isFeatured: z.coerce.boolean().optional(),
  sort: z.enum([
    "price_asc",
    "price_desc",
    "duration_asc",
    "duration_desc",
    "altitude_desc",
    "newest",
  ]).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(12),
  includeUnpublished: z.coerce.boolean().optional(),
});

export const batchDeleteToursSchema = z.object({
  ids: z.array(z.string().min(1)).min(1, "At least one tour ID must be provided"),
});

export type CreateTourInput = z.infer<typeof createTourSchema>;
export type UpdateTourInput = z.infer<typeof updateTourSchema>;
export type TourFilterQueryInput = z.infer<typeof tourFilterQuerySchema>;
export type BatchDeleteToursInput = z.infer<typeof batchDeleteToursSchema>;
