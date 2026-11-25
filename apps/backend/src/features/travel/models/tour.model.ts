import mongoose, { Schema, model, type Document, Types } from "mongoose";
import {
  type ITour,
  TOUR_DIFFICULTY,
  ACTIVITY_TYPE,
  ACCOMMODATION_TYPE,
} from "@starter/types";
import { slugify, extractSlugFromUrl, buildCanonicalUrl } from "../utils/url.util.js";

export interface TourDocument extends Omit<ITour, "id" | "countryId" | "destinationId">, Document {
  countryId: Types.ObjectId;
  destinationId: Types.ObjectId;
}

const itineraryDaySchema = new Schema(
  {
    dayNumber: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    elevationMeters: { type: Number },
    distanceKm: { type: Number },
    walkingHours: { type: Number },
    accommodation: {
      type: String,
      enum: Object.values(ACCOMMODATION_TYPE) as string[],
      default: ACCOMMODATION_TYPE.TEAHOUSE,
    },
    meals: { type: [String], default: [] },
  },
  { _id: false },
);

const tourDepartureSchema = new Schema(
  {
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    totalSeats: { type: Number, required: true, default: 12 },
    bookedSeats: { type: Number, required: true, default: 0 },
    priceOverrideUsd: { type: Number },
    status: {
      type: String,
      enum: ["guaranteed", "filling_fast", "closed"],
      default: "guaranteed",
    },
  },
  { _id: true },
);

const tourFaqSchema = new Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const tourSchema = new Schema<TourDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
      index: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    countryId: {
      type: Schema.Types.ObjectId,
      ref: "Country",
      required: true,
      index: true,
    },
    destinationId: {
      type: Schema.Types.ObjectId,
      ref: "Destination",
      required: true,
      index: true,
    },
    activityType: {
      type: String,
      enum: Object.values(ACTIVITY_TYPE),
      required: true,
      index: true,
    },
    difficulty: {
      type: String,
      enum: Object.values(TOUR_DIFFICULTY),
      required: true,
      index: true,
    },
    durationDays: {
      type: Number,
      required: true,
      min: 1,
      index: true,
    },
    maxAltitudeMeters: {
      type: Number,
      required: true,
      min: 0,
      index: true,
    },
    basePriceUsd: {
      type: Number,
      required: true,
      min: 1,
      index: true,
    },
    groupSizeMin: {
      type: Number,
      default: 1,
    },
    groupSizeMax: {
      type: Number,
      default: 14,
    },
    startingPoint: {
      type: String,
      required: true,
      trim: true,
    },
    endingPoint: {
      type: String,
      required: true,
      trim: true,
    },
    bestSeasons: {
      type: [String],
      required: true,
      default: [],
    },
    coverImage: {
      type: String,
      required: true,
      trim: true,
    },
    thumbnailImage: {
      type: String,
      trim: true,
    },
    galleryImages: {
      type: [String],
      default: [],
    },
    overview: {
      type: String,
      required: true,
      trim: true,
    },
    highlights: {
      type: [String],
      required: true,
      default: [],
    },
    itinerary: {
      type: [itineraryDaySchema],
      required: true,
      default: [],
    },
    included: {
      type: [String],
      required: true,
      default: [],
    },
    excluded: {
      type: [String],
      required: true,
      default: [],
    },
    packingList: {
      type: [String],
      default: [],
    },
    faqs: {
      type: [tourFaqSchema],
      default: [],
    },
    departures: {
      type: [tourDepartureSchema],
      default: [],
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, any>) => {
        ret.id = ret._id.toString();
        if (ret.countryId && typeof ret.countryId === "object") {
          const cid = (ret.countryId.id || ret.countryId._id)?.toString();
          if (ret.countryId.name) {
            ret.country = {
              id: cid,
              name: ret.countryId.name,
              slug: ret.countryId.slug,
              code: ret.countryId.code,
            };
          }
          ret.countryId = cid || (typeof ret.countryId.toHexString === "function" ? ret.countryId.toHexString() : "");
        }
        if (ret.destinationId && typeof ret.destinationId === "object") {
          const did = (ret.destinationId.id || ret.destinationId._id)?.toString();
          if (ret.destinationId.name) {
            ret.destination = {
              id: did,
              name: ret.destinationId.name,
              slug: ret.destinationId.slug,
            };
          }
          ret.destinationId = did || (typeof ret.destinationId.toHexString === "function" ? ret.destinationId.toHexString() : "");
        }
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

tourSchema.index({ title: "text", overview: "text", highlights: "text" });
tourSchema.index({ destinationId: 1, isPublished: 1, basePriceUsd: 1 });
tourSchema.index({ countryId: 1, isPublished: 1 });
tourSchema.index({ activityType: 1, difficulty: 1, isPublished: 1 });

/**
 * Pre-validation hook to ensure url and slug are consistently generated and sanitized.
 * If url is provided (e.g. "/tours/annapurna-circuit"), slug is auto-extracted.
 * If url is not provided, slug is derived from title, and canonical url is constructed.
 */
tourSchema.pre("validate", function () {
  if (this.url && !this.slug) {
    this.slug = extractSlugFromUrl(this.url);
  } else if (!this.slug && this.title) {
    this.slug = slugify(this.title);
  } else if (this.slug) {
    this.slug = slugify(this.slug);
  }

  // Canonicalize URL to ensure consistent /tours/{slug} path
  if (this.slug) {
    this.url = buildCanonicalUrl("tours", this.slug);
  }

  // Fallback thumbnailImage to coverImage if not explicitly specified
  if (!this.thumbnailImage && this.coverImage) {
    this.thumbnailImage = this.coverImage;
  }
});

export const Tour = mongoose.models.Tour || model<TourDocument>("Tour", tourSchema);
