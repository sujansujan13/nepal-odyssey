import crypto from "node:crypto";
import { Booking } from "../models/booking.model.js";
import { Tour } from "../models/tour.model.js";
import { ApiError } from "../../../errors/api-error.js";
import { emailProvider } from "../../auth/email/email.service.js";
import { env } from "../../../config/env.js";
import { logger } from "../../../config/logger.js";
import { BOOKING_STATUS, PAYMENT_STATUS } from "@starter/types";
import type { CreateBookingInput, UpdateBookingStatusInput } from "@starter/validations";
import { bookingConfirmationTemplate } from "../templates/booking-confirmation.template.js";
import { bookingOpsAlertTemplate } from "../templates/booking-ops-alert.template.js";

function generateBookingReference(): string {
  const year = new Date().getFullYear();
  const randomChars = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `NO-${year}-${randomChars}`;
}

export const bookingService = {
  async createBooking(input: CreateBookingInput, userId?: string) {
    const tour = await Tour.findById(input.tourId);
    if (!tour) {
      throw ApiError.notFound("Tour not found");
    }

    if (!tour.isPublished) {
      throw ApiError.badRequest("This tour is currently not available for bookings");
    }

    // Determine total and deposit amounts
    let pricePerPerson = tour.basePriceUsd;

    // Check if departure date matches and has a price override
    if (input.departureDateId && Array.isArray(tour.departures)) {
      const matchedDeparture = tour.departures.find(
        (d: any) => d._id?.toString() === input.departureDateId,
      );
      if (matchedDeparture?.priceOverrideUsd) {
        pricePerPerson = matchedDeparture.priceOverrideUsd;
      }
    }

    const totalAmountUsd = pricePerPerson * input.travelersCount;
    // Standard 20% deposit to lock dates
    const depositAmountUsd = Math.round(totalAmountUsd * 0.2);

    const bookingReference = generateBookingReference();

    const booking = await Booking.create({
      bookingReference,
      tourId: input.tourId,
      userId: userId || undefined,
      departureDateId: input.departureDateId,
      startDate: input.startDate,
      endDate: input.endDate,
      travelersCount: input.travelersCount,
      leadTraveler: input.leadTraveler,
      additionalTravelers: input.additionalTravelers || [],
      totalAmountUsd,
      depositAmountUsd,
      bookingStatus: BOOKING_STATUS.PENDING,
      paymentStatus: PAYMENT_STATUS.UNPAID,
      specialRequests: input.specialRequests,
    });

    // Send confirmation email and ops alert asynchronously
    const emailPayload = {
      leadTravelerName: input.leadTraveler.fullName,
      leadTravelerEmail: input.leadTraveler.email,
      leadTravelerPhone: input.leadTraveler.phone,
      leadTravelerNationality: input.leadTraveler.nationality,
      tourTitle: tour.title,
      bookingReference,
      startDate: input.startDate,
      endDate: input.endDate,
      travelersCount: input.travelersCount,
      totalAmountUsd,
      depositAmountUsd,
      specialRequests: input.specialRequests,
      frontendUrl: env.FRONTEND_URL,
    };

    const guestEmail = bookingConfirmationTemplate(emailPayload);
    const opsEmail = bookingOpsAlertTemplate(emailPayload);

    Promise.allSettled([
      emailProvider.send({
        to: input.leadTraveler.email,
        subject: guestEmail.subject,
        text: guestEmail.text,
        html: guestEmail.html,
      }),
      emailProvider.send({
        to: env.EMAIL_FROM,
        subject: opsEmail.subject,
        text: opsEmail.text,
        html: opsEmail.html,
      }),
    ]).catch((err) => {
      logger.error({ err, bookingReference }, "Failed to deliver booking confirmation emails");
    });

    return booking;
  },

  async getBookingByReference(reference: string, requestingUserId?: string, isAdmin = false) {
    const booking = await Booking.findOne({ bookingReference: reference.toUpperCase() }).populate(
      "tourId",
      "title slug durationDays maxAltitudeMeters coverImage startingPoint endingPoint",
    );

    if (!booking) {
      throw ApiError.notFound(`Booking reference '${reference}' not found`);
    }

    // Permission check: only admin or owner
    if (!isAdmin && booking.userId && booking.userId.toString() !== requestingUserId) {
      throw ApiError.forbidden("Access denied to this booking reference");
    }

    return booking;
  },

  async listUserBookings(userId: string) {
    return Booking.find({ userId })
      .populate("tourId", "title slug durationDays coverImage basePriceUsd")
      .sort({ createdAt: -1 });
  },

  async listAllBookings(status?: string, page = 1, limit = 20) {
    const filter: Record<string, any> = {};
    if (status) filter.bookingStatus = status;

    const skip = (page - 1) * limit;

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate("tourId", "title slug basePriceUsd")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Booking.countDocuments(filter),
    ]);

    return {
      bookings,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  },

  async updateBookingStatus(id: string, input: UpdateBookingStatusInput) {
    const booking = await Booking.findById(id);
    if (!booking) {
      throw ApiError.notFound("Booking not found");
    }

    if (input.bookingStatus) booking.bookingStatus = input.bookingStatus;
    if (input.paymentStatus) booking.paymentStatus = input.paymentStatus;

    await booking.save();
    return booking;
  },
};
