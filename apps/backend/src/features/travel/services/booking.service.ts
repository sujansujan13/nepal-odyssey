import crypto from "node:crypto";
import { Booking } from "../models/booking.model.js";
import { Tour } from "../models/tour.model.js";
import { ApiError } from "../../../errors/api-error.js";
import { emailProvider } from "../../auth/email/email.service.js";
import { logger } from "../../../config/logger.js";
import { BOOKING_STATUS, PAYMENT_STATUS } from "@starter/types";
import type { CreateBookingInput, UpdateBookingStatusInput } from "@starter/validations";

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

    // Send confirmation email asynchronously
    try {
      await emailProvider.send({
        to: input.leadTraveler.email,
        subject: `Booking Confirmation: ${tour.title} (Ref: ${bookingReference})`,
        text: `Dear ${input.leadTraveler.fullName},\n\nThank you for booking with Nepal Odyssey!\n\nTour: ${tour.title}\nBooking Reference: ${bookingReference}\nDates: ${input.startDate} to ${input.endDate}\nTravelers: ${input.travelersCount}\nTotal: $${totalAmountUsd} USD (Deposit: $${depositAmountUsd} USD)\n\nOur expedition specialist will contact you shortly with your comprehensive trip dossier.`,
        html: `<h2>Namaste ${input.leadTraveler.fullName},</h2><p>Thank you for choosing Nepal Odyssey for your Himalayan adventure!</p><p><strong>Tour:</strong> ${tour.title}<br/><strong>Reference:</strong> ${bookingReference}<br/><strong>Dates:</strong> ${input.startDate} to ${input.endDate}<br/><strong>Travelers:</strong> ${input.travelersCount}<br/><strong>Total Price:</strong> $${totalAmountUsd} USD</p><p>Our expedition specialist will review your details and reach out within 24 hours.</p>`,
      });
    } catch (err) {
      logger.error({ err, bookingReference }, "Failed to deliver booking confirmation email");
    }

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
