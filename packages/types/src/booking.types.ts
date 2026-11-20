/**
 * Booking and Custom Inquiry domain contracts.
 */

export const BOOKING_STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  CANCELLED: "cancelled",
  COMPLETED: "completed",
} as const;

export type BookingStatus = (typeof BOOKING_STATUS)[keyof typeof BOOKING_STATUS];

export const PAYMENT_STATUS = {
  UNPAID: "unpaid",
  DEPOSIT_PAID: "deposit_paid",
  FULLY_PAID: "fully_paid",
  REFUNDED: "refunded",
} as const;

export type PaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS];

export interface ITravelerDetails {
  fullName: string;
  email: string;
  phone?: string;
  nationality: string;
  passportNumber?: string;
  dietaryRequirements?: string;
  medicalConditions?: string;
}

export interface IBooking {
  id: string;
  bookingReference: string; // e.g. "NO-2026-X8B9"
  tourId: string;
  userId?: string;
  departureDateId?: string;
  startDate: string;
  endDate: string;
  travelersCount: number;
  leadTraveler: ITravelerDetails;
  additionalTravelers?: ITravelerDetails[];
  totalAmountUsd: number;
  depositAmountUsd: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  specialRequests?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export type CreateBookingDTO = Omit<IBooking, "id" | "bookingReference" | "createdAt" | "updatedAt">;

export const INQUIRY_BUDGET_TIER = {
  STANDARD: "standard",
  COMFORT: "comfort",
  LUXURY: "luxury",
} as const;

export type InquiryBudgetTier = (typeof INQUIRY_BUDGET_TIER)[keyof typeof INQUIRY_BUDGET_TIER];

export const INQUIRY_STATUS = {
  NEW: "new",
  IN_REVIEW: "in_review",
  CONTACTED: "contacted",
  CONVERTED: "converted",
  CLOSED: "closed",
} as const;

export type InquiryStatus = (typeof INQUIRY_STATUS)[keyof typeof INQUIRY_STATUS];

export interface IInquiry {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  country?: string;
  tourId?: string;
  destinationId?: string;
  activityType?: string;
  estimatedDates?: string;
  durationDays?: number;
  travelersCount?: number;
  budgetTier?: InquiryBudgetTier;
  message: string;
  status: InquiryStatus;
  notes?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export type CreateInquiryDTO = Omit<IInquiry, "id" | "status" | "notes" | "createdAt" | "updatedAt">;
