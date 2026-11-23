import mongoose, { Schema, model, type Document, Types } from "mongoose";
import { type IBlog, BLOG_CATEGORY } from "@starter/types";
import { slugify, extractSlugFromUrl, buildCanonicalUrl } from "../utils/url.util.js";

export interface BlogDocument
  extends Omit<IBlog, "id" | "relatedCountryId" | "relatedDestinationId" | "relatedTourIds">,
    Document {
  relatedCountryId?: Types.ObjectId;
  relatedDestinationId?: Types.ObjectId;
  relatedTourIds?: Types.ObjectId[];
}

const blogSchema = new Schema<BlogDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
      index: true,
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
    excerpt: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    content: {
      type: String,
      required: true,
    },
    coverImage: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      name: { type: String, required: true, trim: true },
      role: { type: String, required: true, trim: true },
      avatarUrl: { type: String, trim: true },
    },
    category: {
      type: String,
      enum: Object.values(BLOG_CATEGORY),
      required: true,
      index: true,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    readingTimeMinutes: {
      type: Number,
      default: 5,
    },
    relatedCountryId: {
      type: Schema.Types.ObjectId,
      ref: "Country",
      index: true,
    },
    relatedDestinationId: {
      type: Schema.Types.ObjectId,
      ref: "Destination",
      index: true,
    },
    relatedTourIds: [
      {
        type: Schema.Types.ObjectId,
        ref: "Tour",
        index: true,
      },
    ],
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
    publishedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, any>) => {
        ret.id = ret._id.toString();
        if (ret.relatedCountryId && typeof ret.relatedCountryId === "object" && ret.relatedCountryId.toString) {
          ret.relatedCountryId = ret.relatedCountryId.toString();
        }
        if (ret.relatedDestinationId && typeof ret.relatedDestinationId === "object" && ret.relatedDestinationId.toString) {
          ret.relatedDestinationId = ret.relatedDestinationId.toString();
        }
        if (Array.isArray(ret.relatedTourIds)) {
          ret.relatedTourIds = ret.relatedTourIds.map((tid: any) =>
            typeof tid === "object" && tid.toString ? tid.toString() : tid,
          );
        }
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

blogSchema.index({ title: "text", excerpt: "text", tags: "text" });
blogSchema.index({ isPublished: 1, publishedAt: -1 });

/**
 * Pre-validation hook to ensure blog url and slug are consistently generated and sanitized.
 */
blogSchema.pre("validate", function () {
  if (this.url && !this.slug) {
    this.slug = extractSlugFromUrl(this.url);
  } else if (!this.slug && this.title) {
    this.slug = slugify(this.title);
  } else if (this.slug) {
    this.slug = slugify(this.slug);
  }

  // Canonicalize URL to ensure consistent /blog/{slug} path
  if (this.slug) {
    this.url = buildCanonicalUrl("blog", this.slug);
  }
});

export const Blog = mongoose.models.Blog || model<BlogDocument>("Blog", blogSchema);
