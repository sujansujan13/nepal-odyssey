import mongoose, {
  type HydratedDocument,
  Schema,
  model,
  type InferSchemaType,
} from "mongoose";
import { ROLES } from "@starter/types";

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },

    passwordHash: {
      type: String,
      select: false,
    },

    avatarUrl: {
      type: String,
      trim: true,
    },

    role: {
      type: String,
      enum: [ROLES.SUPERADMIN, ROLES.ADMIN, ROLES.MEMBER],
      default: ROLES.MEMBER,
      required: true,
      index: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      required: true,
      index: true,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
      required: true,
    },

    emailVerificationTokenHash: {
      type: String,
      select: false,
    },

    emailVerificationTokenExpiresAt: {
      type: Date,
      select: false,
    },
    passwordResetTokenHash: {
      type: String,
      select: false,
    },
    passwordResetTokenExpiresAt: {
      type: Date,
      select: false,
    },
    passwordChangedAt: {
      type: Date,
      select: false,
    },
    lastLoginAt: {
      type: Date, // Records global last login timestamp
    },
  },
  { timestamps: true },
);

userSchema.add({
  unverifiedExpiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 1000 * 60 * 60 * 24),
    select: false,
  },
});

// Enforce unique token hashes (ignoring null/undefined)
userSchema.index(
  { passwordResetTokenHash: 1 },
  {
    unique: true,
    partialFilterExpression: { $type: "string" },
    name: "uniq_password_reset_token_hash",
  },
);

// Automatically delete unverified users after 24 hours if not verified
userSchema.index(
  { unverifiedExpiresAt: 1 },
  {
    expireAfterSeconds: 0,
    partialFilterExpression: { isEmailVerified: false },
  },
);

// Prevent duplicate email addresses.
userSchema.index({ email: 1 }, { unique: true, name: "uniq_users_email" });

// Enforce uniqueness only for string token hashes.
userSchema.index(
  { emailVerificationTokenHash: 1 },
  {
    unique: true,
    partialFilterExpression: {
      emailVerificationTokenHash: { $type: "string" },
    },
    name: "uniq_email_verification_token_hash",
  },
);

// Infer TypeScript fields directly from the schema.
export type UserFields = InferSchemaType<typeof userSchema>;

// Export the full Mongoose Document type (includes .id, ._id, timestamps, etc.)
export type UserDocument = HydratedDocument<UserFields>;

// Reuse the existing model during development/hot reload.
export const User = mongoose.models.User ?? model("User", userSchema);
