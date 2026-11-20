import { Inquiry } from "../models/inquiry.model.js";
import { Tour } from "../models/tour.model.js";
import { Destination } from "../models/destination.model.js";
import { ApiError } from "../../../errors/api-error.js";
import { emailProvider } from "../../auth/email/email.service.js";
import { env } from "../../../config/env.js";
import { logger } from "../../../config/logger.js";
import type { CreateInquiryInput, UpdateInquiryStatusInput } from "@starter/validations";
import { inquiryAcknowledgementTemplate } from "../templates/inquiry-acknowledgement.template.js";
import { inquiryOpsAlertTemplate } from "../templates/inquiry-ops-alert.template.js";

export const inquiryService = {
  async createInquiry(input: CreateInquiryInput) {
    const inquiry = await Inquiry.create(input);

    // Send acknowledgement email and ops alert asynchronously
    const emailPayload = {
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      country: input.country,
      activityType: input.activityType,
      budgetTier: input.budgetTier,
      travelersCount: input.travelersCount,
      durationDays: input.durationDays,
      estimatedDates: input.estimatedDates,
      message: input.message,
      frontendUrl: env.FRONTEND_URL,
    };

    const ackEmail = inquiryAcknowledgementTemplate(emailPayload);
    const opsEmail = inquiryOpsAlertTemplate(emailPayload);

    Promise.allSettled([
      emailProvider.send({
        to: input.email,
        subject: ackEmail.subject,
        text: ackEmail.text,
        html: ackEmail.html,
      }),
      emailProvider.send({
        to: env.EMAIL_FROM,
        subject: opsEmail.subject,
        text: opsEmail.text,
        html: opsEmail.html,
      }),
    ]).catch((err) => {
      logger.error({ err, email: input.email }, "Failed to send inquiry confirmation emails");
    });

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
