import { z } from "zod";
import {
  emailSchema,
  passwordCreationSchema,
  passwordLoginSchema,
} from "./common.validation.js";

/**
 * Registration API Request Schema (Backend payload)
 */
export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name cannot exceed 100 characters"),
  email: emailSchema,
  password: passwordCreationSchema,
});

/**
 * Registration Form Schema (Client-side form with confirm password)
 */
export const registerFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name is required")
      .max(100, "Name cannot exceed 100 characters"),
    email: emailSchema,
    password: passwordCreationSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/**
 * Login Request & Form Schema
 */
export const loginSchema = z.object({
  email: emailSchema,
  password: passwordLoginSchema,
});

/**
 * Email Verification Token Query / Body Schema
 */
export const verifyEmailSchema = z.object({
  token: z
    .string()
    .trim()
    .regex(/^[a-f0-9]{64}$/i, "Invalid token format"),
});

/**
 * Resend Verification Email Schema
 */
export const resendVerificationSchema = z.object({
  email: emailSchema,
});

/**
 * Forgot Password Request Schema
 */
export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

/**
 * Reset Password API Payload Schema (Backend)
 */
export const resetPasswordSchema = z.object({
  token: z
    .string()
    .trim()
    .regex(/^[a-f0-9]{64}$/i, "Invalid token format"),
  password: passwordCreationSchema,
});

/**
 * Reset Password Form Schema (Frontend form with confirm password)
 */
export const resetPasswordFormSchema = z
  .object({
    password: passwordCreationSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

// -----------------------------------------------------------------------------
// Inferred TypeScript Types
// -----------------------------------------------------------------------------

export type RegisterInput = z.infer<typeof registerSchema>;
export type RegisterSchemaType = RegisterInput;
export type RegisterFormData = z.infer<typeof registerFormSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type LoginSchemaType = LoginInput;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ForgotPasswordSchemaType = ForgotPasswordInput;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordFormSchema>;

/**
 * Role Schema for validating role assignments or updates
 */
export const roleSchema = z.enum(["superadmin", "admin", "member"]);
export type RoleInput = z.infer<typeof roleSchema>;

/**
 * Superadmin schema for mutating user roles
 */
export const changeRoleSchema = z.object({
  role: roleSchema,
});
export type ChangeRoleInput = z.infer<typeof changeRoleSchema>;

/**
 * Superadmin schema for purging (hard-deleting) user accounts.
 * Requires confirming the target user's email to guard against catastrophic accidental deletions.
 */
export const purgeUserSchema = z.object({
  confirmEmail: emailSchema,
});
export type PurgeUserInput = z.infer<typeof purgeUserSchema>;

/**
 * Admin update user status schema (toggle active or change role)
 */
export const updateUserStatusSchema = z.object({
  isActive: z.boolean().optional(),
  role: roleSchema.optional(),
});
export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;

/**
 * Admin & Superadmin list users query schema with pagination, text search, and status filters
 */
export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
  role: z.enum(["superadmin", "admin", "member", "all"]).optional(),
  status: z.enum(["active", "inactive", "all"]).optional(),
});
export type ListUsersQueryInput = z.infer<typeof listUsersQuerySchema>;



