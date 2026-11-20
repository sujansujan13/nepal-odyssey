import mongoose, { Schema, model, type Document, Types } from "mongoose";
import type { IDestination } from "@starter/types";

export interface DestinationDocument extends Omit<IDestination, "id" | "countryId">, Document {
  countryId: Types.ObjectId;
}

const destinationSchema = new Schema<DestinationDocument>(
  {
    countryId: {
      type: Schema.Types.ObjectId,
      ref: "Country",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    heroImage: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    climateInfo: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    permitsRequired: {
      type: [String],
      default: [],
    },
    bestSeasons: {
      type: [String],
      required: true,
      default: [],
    },
    highlights: {
      type: [String],
      required: true,
      default: [],
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    order: {
      type: Number,
      default: 0,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, any>) => {
        ret.id = ret._id.toString();
        if (ret.countryId && typeof ret.countryId === "object" && ret.countryId.toString) {
          ret.countryId = ret.countryId.toString();
        }
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

destinationSchema.index({ countryId: 1, slug: 1 });

export const Destination =
  mongoose.models.Destination || model<DestinationDocument>("Destination", destinationSchema);
