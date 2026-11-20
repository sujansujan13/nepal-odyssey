import { z } from "zod";

/**
 * File MIME Type Whitelists
 */
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const ALLOWED_VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
] as const;

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  "application/pdf",
] as const;

export const ALLOWED_MEDIA_MIME_TYPES = [
  ...ALLOWED_IMAGE_MIME_TYPES,
  ...ALLOWED_VIDEO_MIME_TYPES,
] as const;

/**
 * File Size Limits (in Bytes)
 */
export const MAX_FILE_SIZES = {
  AVATAR: 5 * 1024 * 1024,      // 5 MB
  IMAGE: 10 * 1024 * 1024,      // 10 MB
  VIDEO: 50 * 1024 * 1024,      // 50 MB
  DOCUMENT: 20 * 1024 * 1024,   // 20 MB
} as const;

/**
 * Storage Provider configuration schema (used in env parsing)
 */
export const storageProviderSchema = z
  .enum(["local", "cloudinary", "s3"])
  .default("local");

/**
 * Upload Category Schema
 */
export const uploadCategorySchema = z.enum(["avatar", "media", "document"]);

export type UploadCategoryInput = z.infer<typeof uploadCategorySchema>;

/**
 * Schema for requesting file deletion
 */
export const deleteFileSchema = z.object({
  fileKey: z.string().trim().min(1, "File key is required"),
});

export type DeleteFileInput = z.infer<typeof deleteFileSchema>;

/**
 * Validates a file's MIME type and size against its upload category
 */
export function validateFileConstraints(
  mimeType: string,
  sizeBytes: number,
  category: "avatar" | "media" | "document",
): { valid: boolean; error?: string } {
  // 1. Avatar validation (Strictly images up to 5MB)
  if (category === "avatar") {
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(mimeType as any)) {
      return {
        valid: false,
        error: "Avatars must be an image (JPEG, PNG, WebP, or GIF)",
      };
    }
    if (sizeBytes > MAX_FILE_SIZES.AVATAR) {
      return {
        valid: false,
        error: `Avatar file size must be less than ${MAX_FILE_SIZES.AVATAR / (1024 * 1024)}MB`,
      };
    }
    return { valid: true };
  }

  // 2. Media validation (Images & Videos up to category limit)
  if (category === "media") {
    const isImage = ALLOWED_IMAGE_MIME_TYPES.includes(mimeType as any);
    const isVideo = ALLOWED_VIDEO_MIME_TYPES.includes(mimeType as any);

    if (!isImage && !isVideo) {
      return {
        valid: false,
        error: "Media files must be an image (JPEG, PNG, WebP, GIF) or video (MP4, WebM, QuickTime)",
      };
    }

    const limit = isVideo ? MAX_FILE_SIZES.VIDEO : MAX_FILE_SIZES.IMAGE;
    const limitLabel = isVideo ? "50MB" : "10MB";

    if (sizeBytes > limit) {
      return {
        valid: false,
        error: `File size exceeds maximum allowed of ${limitLabel}`,
      };
    }
    return { valid: true };
  }

  // 3. Document validation (PDFs up to 20MB)
  if (category === "document") {
    if (!ALLOWED_DOCUMENT_MIME_TYPES.includes(mimeType as any)) {
      return {
        valid: false,
        error: "Documents must be in PDF format",
      };
    }
    if (sizeBytes > MAX_FILE_SIZES.DOCUMENT) {
      return {
        valid: false,
        error: `Document size must be less than ${MAX_FILE_SIZES.DOCUMENT / (1024 * 1024)}MB`,
      };
    }
    return { valid: true };
  }

  return { valid: false, error: "Invalid upload category" };
}
