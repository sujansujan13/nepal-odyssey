import mongoose, { Schema, model, type Document, Types } from "mongoose";
import {
  type IInquiry,
  INQUIRY_BUDGET_TIER,
  INQUIRY_STATUS,
} from "@starter/types";

export interface InquiryDocument
  extends Omit<IInquiry, "id" | "tourId" | "destinationId">,
    Document {
  tourId?: Types.ObjectId;
  destinationId?: Types.ObjectId;
}

const inquirySchema = new Schema<InquiryDocument>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    phone: {
      type: String,
      trim: true,
    },
    country: {
      type: String,
      trim: true,
    },
    tourId: {
      type: Schema.Types.ObjectId,
      ref: "Tour",
      index: true,
    },
    destinationId: {
      type: Schema.Types.ObjectId,
      ref: "Destination",
      index: true,
    },
    activityType: {
      type: String,
      trim: true,
    },
    estimatedDates: {
      type: String,
      trim: true,
    },
    durationDays: {
      type: Number,
      min: 1,
    },
    travelersCount: {
      type: Number,
      min: 1,
    },
    budgetTier: {
      type: String,
      enum: Object.values(INQUIRY_BUDGET_TIER),
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    status: {
      type: String,
      enum: Object.values(INQUIRY_STATUS),
      default: INQUIRY_STATUS.NEW,
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, any>) => {
        ret.id = ret._id.toString();
        if (ret.tourId && typeof ret.tourId === "object" && ret.tourId.toString) {
          ret.tourId = ret.tourId.toString();
        }
        if (ret.destinationId && typeof ret.destinationId === "object" && ret.destinationId.toString) {
          ret.destinationId = ret.destinationId.toString();
        }
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

inquirySchema.index({ status: 1, createdAt: -1 });

export const Inquiry = mongoose.models.Inquiry || model<InquiryDocument>("Inquiry", inquirySchema);
