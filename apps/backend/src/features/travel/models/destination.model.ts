import mongoose, { Schema, model, type Document, Types } from "mongoose";
import type { IDestination } from "@starter/types";
import { slugify, extractSlugFromUrl, buildCanonicalUrl } from "../utils/url.util.js";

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
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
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
    content: {
      type: String,
      trim: true,
      default: "",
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
        if (ret.countryId) {
          if (typeof ret.countryId === "object") {
            const countryObj = ret.countryId;
            const cid = (countryObj.id || countryObj._id)?.toString();
            if (countryObj.name) {
              ret.country = {
                id: cid,
                name: countryObj.name,
                slug: countryObj.slug,
                code: countryObj.code,
              };
            }
            if (cid) {
              ret.countryId = cid;
            } else if (typeof countryObj.toHexString === "function") {
              ret.countryId = countryObj.toHexString();
            } else if (typeof countryObj.toString === "function") {
              const str = countryObj.toString();
              ret.countryId = str === "[object Object]" ? "" : str;
            }
          }
        }
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

destinationSchema.index({ countryId: 1, slug: 1 });

/**
 * Pre-validation hook to ensure destination url and slug are consistently generated and sanitized.
 */
destinationSchema.pre("validate", function () {
  if (this.url && !this.slug) {
    this.slug = extractSlugFromUrl(this.url);
  } else if (!this.slug && this.name) {
    this.slug = slugify(this.name);
  } else if (this.slug) {
    this.slug = slugify(this.slug);
  }

  // Canonicalize URL to ensure consistent /destinations/{slug} path
  if (this.slug) {
    this.url = buildCanonicalUrl("destinations", this.slug);
  }
});

export const Destination =
  mongoose.models.Destination || model<DestinationDocument>("Destination", destinationSchema);
