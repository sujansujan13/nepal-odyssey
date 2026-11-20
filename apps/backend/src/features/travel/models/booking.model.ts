import mongoose, { Schema, model, type Document, Types } from "mongoose";
import {
  type IBooking,
  BOOKING_STATUS,
  PAYMENT_STATUS,
} from "@starter/types";

export interface BookingDocument extends Omit<IBooking, "id" | "tourId" | "userId">, Document {
  tourId: Types.ObjectId;
  userId?: Types.ObjectId;
}

const travelerDetailsSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    nationality: { type: String, required: true, trim: true },
    passportNumber: { type: String, trim: true },
    dietaryRequirements: { type: String, trim: true },
    medicalConditions: { type: String, trim: true },
  },
  { _id: false },
);

const bookingSchema = new Schema<BookingDocument>(
  {
    bookingReference: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    tourId: {
      type: Schema.Types.ObjectId,
      ref: "Tour",
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    departureDateId: {
      type: String,
    },
    startDate: {
      type: String,
      required: true,
    },
    endDate: {
      type: String,
      required: true,
    },
    travelersCount: {
      type: Number,
      required: true,
      min: 1,
    },
    leadTraveler: {
      type: travelerDetailsSchema,
      required: true,
    },
    additionalTravelers: {
      type: [travelerDetailsSchema],
      default: [],
    },
    totalAmountUsd: {
      type: Number,
      required: true,
      min: 0,
    },
    depositAmountUsd: {
      type: Number,
      required: true,
      min: 0,
    },
    bookingStatus: {
      type: String,
      enum: Object.values(BOOKING_STATUS),
      default: BOOKING_STATUS.PENDING,
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.UNPAID,
      index: true,
    },
    specialRequests: {
      type: String,
      trim: true,
      maxlength: 1000,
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
        if (ret.userId && typeof ret.userId === "object" && ret.userId.toString) {
          ret.userId = ret.userId.toString();
        }
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

bookingSchema.index({ userId: 1, createdAt: -1 });

export const Booking = mongoose.models.Booking || model<BookingDocument>("Booking", bookingSchema);
