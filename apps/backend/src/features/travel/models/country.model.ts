import mongoose, { Schema, model, type Document } from "mongoose";
import type { ICountry } from "@starter/types";

export interface CountryDocument extends Omit<ICountry, "id">, Document {}

const countrySchema = new Schema<CountryDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      minlength: 3,
      maxlength: 3,
    },
    tagline: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    overview: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    heroImage: {
      type: String,
      required: true,
      trim: true,
    },
    bestTimeToVisit: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    visaInfo: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    currency: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    languages: {
      type: [String],
      required: true,
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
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
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

export const Country = mongoose.models.Country || model<CountryDocument>("Country", countrySchema);
