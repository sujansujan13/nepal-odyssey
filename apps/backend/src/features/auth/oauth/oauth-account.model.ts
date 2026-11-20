import mongoose, { Schema, model, type Document } from "mongoose";

export interface IOAuthAccount extends Document {
  userId: mongoose.Types.ObjectId;
  provider: "google" | "github" | string;
  providerUserId: string; // The sub (Google) or id (GitHub)
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

const oauthAccountSchema = new Schema<IOAuthAccount>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    provider: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    providerUserId: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
  },
  { timestamps: true },
);

// Compound Unique Index:
// Guarantees that a single 3rd-party identity (e.g. Google sub 12345)
// can be linked to at most ONE user account in our database.
oauthAccountSchema.index(
  { provider: 1, providerUserId: 1 },
  { unique: true, name: "uniq_provider_providerUserId" },
);

export const OAuthAccount =
  mongoose.models.OAuthAccount ??
  model<IOAuthAccount>("OAuthAccount", oauthAccountSchema);

