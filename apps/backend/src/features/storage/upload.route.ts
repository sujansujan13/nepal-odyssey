import { Router } from "express";
import { PERMISSIONS } from "@starter/types";
import { deleteFileSchema } from "@starter/validations";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { requirePermission } from "../../middleware/permission.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import {
  uploadSingleAvatar,
  uploadSingleMedia,
} from "../../middleware/upload.middleware.js";
import {
  uploadAvatarHandler,
  uploadMediaHandler,
  deleteFileHandler,
} from "./upload.controller.js";

const router = Router();

/**
 * @route   POST /api/uploads/avatar
 * @desc    Upload & update the authenticated user's profile avatar
 * @access  Private (Any authenticated & active user)
 */
router.post(
  "/avatar",
  requireAuth,
  uploadSingleAvatar,
  uploadAvatarHandler,
);

/**
 * @route   POST /api/uploads/media
 * @desc    Upload media assets (Images & Videos up to 50MB)
 * @access  Private (Requires 'media:upload' permission or 'admin' role)
 */
router.post(
  "/media",
  requireAuth,
  requirePermission(PERMISSIONS.MEDIA_UPLOAD),
  uploadSingleMedia,
  uploadMediaHandler,
);

/**
 * @route   DELETE /api/uploads
 * @desc    Delete an asset from storage using its storage key
 * @access  Private (Requires 'media:delete' permission or 'admin' role)
 */
router.delete(
  "/",
  requireAuth,
  requirePermission(PERMISSIONS.MEDIA_DELETE),
  validate(deleteFileSchema),
  deleteFileHandler,
);

export default router;
