import { z } from "zod";

/**
 * Standard Email Schema:
 * Validates RFC-compliant email, trimmed, with max 254 characters (RFC 5321 limit).
 */
export const emailSchema = z
  .string()
  .min(1, "Email address is required")
  .email("Please provide a valid email address")
  .trim()
  .max(254, "Email must not exceed 254 characters");

/**
 * Strict Password Creation & Reset Policy:
 * - Minimum 8 characters, maximum 128
 * - Uppercase, lowercase, number, special character
 * - Guards against Bcrypt's 72-byte truncation limit using universal TextEncoder
 */
export const passwordCreationSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long")
  .max(128, "Password must not exceed 128 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character")
  .refine(
    (value) => new TextEncoder().encode(value).length <= 72,
    "Password must not exceed 72 UTF-8 bytes (Bcrypt limitation)",
  );

/**
 * Password validation for LOGIN:
 * Simple non-empty check (avoids locking out legacy passwords).
 */
export const passwordLoginSchema = z
  .string()
  .min(1, "Password is required")
  .max(128, "Password must not exceed 128 characters");
