import { z } from "zod";
import { emailSchema, mongoIdSchema } from "./common.validation.js";

export const bookingStatusEnum = z.enum([
  "pending",
  "confirmed",
  "cancelled",
  "completed",
]);

export const paymentStatusEnum = z.enum([
  "unpaid",
  "deposit_paid",
  "fully_paid",
  "refunded",
]);

export const inquiryBudgetTierEnum = z.enum([
  "standard",
  "comfort",
  "luxury",
]);

export const inquiryStatusEnum = z.enum([
  "new",
  "in_review",
  "contacted",
  "converted",
  "closed",
]);

export const travelerDetailsSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: emailSchema,
  phone: z.string().trim().max(30).optional(),
  nationality: z.string().trim().min(2, "Nationality is required").max(60),
  passportNumber: z.string().trim().max(40).optional(),
  dietaryRequirements: z.string().trim().max(300).optional(),
  medicalConditions: z.string().trim().max(500).optional(),
});

export const createBookingSchema = z.object({
  tourId: mongoIdSchema,
  departureDateId: z.string().optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Start date must be in YYYY-MM-DD format"),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "End date must be in YYYY-MM-DD format"),
  travelersCount: z.number().int().positive().max(30),
  leadTraveler: travelerDetailsSchema,
  additionalTravelers: z.array(travelerDetailsSchema).optional(),
  specialRequests: z.string().trim().max(1000).optional(),
});

export const updateBookingStatusSchema = z.object({
  bookingStatus: bookingStatusEnum.optional(),
  paymentStatus: paymentStatusEnum.optional(),
});

export const createInquirySchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: emailSchema,
  phone: z.string().trim().max(30).optional(),
  country: z.string().trim().max(80).optional(),
  tourId: mongoIdSchema.optional(),
  destinationId: mongoIdSchema.optional(),
  activityType: z.string().trim().max(60).optional(),
  estimatedDates: z.string().trim().max(100).optional(),
  durationDays: z.number().int().positive().max(90).optional(),
  travelersCount: z.number().int().positive().max(50).optional(),
  budgetTier: inquiryBudgetTierEnum.optional(),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(3000),
});

export const updateInquiryStatusSchema = z.object({
  status: inquiryStatusEnum,
  notes: z.string().trim().max(2000).optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>;
export type CreateInquiryInput = z.infer<typeof createInquirySchema>;
export type UpdateInquiryStatusInput = z.infer<typeof updateInquiryStatusSchema>;
