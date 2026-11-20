import multer, { MulterError } from "multer";
import type { Request, Response, NextFunction } from "express";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_MEDIA_MIME_TYPES,
  MAX_FILE_SIZES,
} from "@starter/validations";
import { ApiError } from "../errors/api-error.js";

// Keep files in memory as Buffers for stream processing (Local or Cloudinary)
const storage = multer.memoryStorage();

/**
 * Avatar Multer Instance (Strictly images, max 5MB)
 */
const avatarMulter = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZES.AVATAR,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype as any)) {
      return cb(
        ApiError.badRequest(
          "Invalid file type. Avatars must be JPEG, PNG, WebP, or GIF",
        ),
      );
    }
    cb(null, true);
  },
}).single("avatar");

/**
 * Media Multer Instance (Images & Videos up to 50MB)
 */
const mediaMulter = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZES.VIDEO,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MEDIA_MIME_TYPES.includes(file.mimetype as any)) {
      return cb(
        ApiError.badRequest(
          "Invalid file type. Supported formats: JPEG, PNG, WebP, GIF, MP4, WebM, QuickTime",
        ),
      );
    }
    cb(null, true);
  },
}).single("file");

/**
 * Helper to wrap Multer middleware with standardized ApiError handling
 */
function handleMulter(multerMiddleware: (req: Request, res: Response, next: NextFunction) => void) {
  return (req: Request, res: Response, next: NextFunction) => {
    multerMiddleware(req, res, (err: unknown) => {
      if (!err) {
        return next();
      }

      if (err instanceof MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return next(ApiError.badRequest("File exceeds maximum allowed size limit"));
        }
        if (err.code === "LIMIT_UNEXPECTED_FILE") {
          return next(ApiError.badRequest(`Unexpected field name. Received: ${err.field}`));
        }
        return next(ApiError.badRequest(`Upload error: ${err.message}`));
      }

      next(err);
    });
  };
}

export const uploadSingleAvatar = handleMulter(avatarMulter);
export const uploadSingleMedia = handleMulter(mediaMulter);
