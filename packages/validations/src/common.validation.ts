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

/**
 * URL Slug Schema:
 * Lowercase alphanumeric characters and hyphens only, e.g. "everest-base-camp-trek".
 */
export const slugSchema = z
  .string()
  .min(2, "Slug must be at least 2 characters long")
  .max(120, "Slug must not exceed 120 characters")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must contain only lowercase letters, numbers, and hyphens (no leading or trailing hyphens)");

/**
 * Canonical URL path schema, e.g. "/tours/everest-base-camp-trek" or full URL
 */
export const urlPathSchema = z
  .string()
  .trim()
  .min(2, "URL must be at least 2 characters")
  .max(200, "URL must not exceed 200 characters");

/**
 * Image URL Schema:
 * Validates either absolute URLs (http://, https://) or relative storage paths (/uploads/...).
 */
export const imageUrlSchema = z
  .string()
  .trim()
  .min(1, "Image path or URL is required")
  .refine(
    (val) =>
      val.startsWith("/") ||
      val.startsWith("http://") ||
      val.startsWith("https://") ||
      val.startsWith("blob:") ||
      val.startsWith("data:"),
    {
      message: "Image must be a valid URL or uploaded storage path (e.g. /uploads/... or https://...)",
    },
  );

/**
 * MongoDB ObjectID Schema:
 * 24 hex character string.
 */
export const mongoIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid identifier format");

/**
 * ISO Date String Schema (YYYY-MM-DD or full ISO 8601)
 */
export const isoDateStringSchema = z
  .string()
  .refine((val) => !isNaN(Date.parse(val)), {
    message: "Must be a valid ISO date string",
  });
