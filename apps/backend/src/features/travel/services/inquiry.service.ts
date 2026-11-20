import { Inquiry } from "../models/inquiry.model.js";
import { Tour } from "../models/tour.model.js";
import { Destination } from "../models/destination.model.js";
import { ApiError } from "../../../errors/api-error.js";
import { emailProvider } from "../../auth/email/email.service.js";
import { logger } from "../../../config/logger.js";
import type { CreateInquiryInput, UpdateInquiryStatusInput } from "@starter/validations";

export const inquiryService = {
  async createInquiry(input: CreateInquiryInput) {
    const inquiry = await Inquiry.create(input);

    // Send acknowledgement email to customer
    try {
      await emailProvider.send({
        to: input.email,
        subject: "We received your Nepal Odyssey Expedition Inquiry",
        text: `Dear ${input.fullName},\n\nThank you for reaching out to Nepal Odyssey! We have received your custom inquiry and our Himalayan itinerary planners are reviewing your requirements.\n\nWe will get back to you within 24 hours.\n\nWarm regards,\nThe Nepal Odyssey Team`,
        html: `<h2>Namaste ${input.fullName},</h2><p>Thank you for reaching out to Nepal Odyssey! We have received your inquiry regarding custom Himalayan travel.</p><p>One of our senior trip specialists will review your requirements and reach out within 24 hours.</p>`,
      });
    } catch (err) {
      logger.error({ err, email: input.email }, "Failed to send inquiry confirmation email");
    }

    return inquiry;
  },

  async listInquiries(status?: string, page = 1, limit = 20) {
    const filter: Record<string, any> = {};
    if (status) filter.status = status;

    const skip = (page - 1) * limit;

    const [inquiries, total] = await Promise.all([
      Inquiry.find(filter)
        .populate("tourId", "title slug")
        .populate("destinationId", "name slug")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Inquiry.countDocuments(filter),
    ]);

    return {
      inquiries,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  },

  async updateInquiryStatus(id: string, input: UpdateInquiryStatusInput) {
    const inquiry = await Inquiry.findById(id);
    if (!inquiry) {
      throw ApiError.notFound("Inquiry not found");
    }

    inquiry.status = input.status;
    if (input.notes !== undefined) {
      inquiry.notes = input.notes;
    }

    await inquiry.save();
    return inquiry;
  },
};
