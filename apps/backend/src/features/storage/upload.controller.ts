import type { Request, Response } from "express";
import { storageService } from "./storage.service.js";
import { User } from "../auth/models/user.model.js";
import { ApiError } from "../../errors/api-error.js";
import { ApiResponse } from "../../utils/api-response.utils.js";
import { logger } from "../../config/logger.js";

/**
 * Upload and update the authenticated user's avatar.
 * Cleans up the previous local avatar file if one existed.
 */
export async function uploadAvatarHandler(req: Request, res: Response) {
  if (!req.file) {
    throw ApiError.badRequest("Please provide an avatar image file (field name: 'avatar')");
  }

  const userId = req.user!.id;
  const currentUser = await User.findById(userId);

  if (!currentUser) {
    throw ApiError.notFound("User not found");
  }

  // 1. Upload new avatar via active storage provider
  const uploadResult = await storageService.upload(req.file, {
    category: "avatar",
    userId,
  });

  // 2. Best Practice: Clean up old local avatar to avoid disk bloating
  const previousAvatar = currentUser.avatarUrl;
  if (previousAvatar && previousAvatar.startsWith("/uploads/avatar/")) {
    const oldKey = previousAvatar.replace("/uploads/", "");
    storageService.delete(oldKey).catch((err) => {
      logger.warn({ err, oldKey }, "Failed to delete previous avatar on replace");
    });
  }

  // 3. Persist new avatar URL to user profile
  currentUser.avatarUrl = uploadResult.url;
  await currentUser.save();

  logger.info({ userId, avatarUrl: uploadResult.url }, "User avatar updated");

  res.status(200).json(
    ApiResponse.success(
      {
        user: {
          id: currentUser.id,
          name: currentUser.name,
          email: currentUser.email,
          avatarUrl: currentUser.avatarUrl,
        },
        upload: uploadResult,
      },
      "Avatar uploaded and profile updated successfully",
    ),
  );
}

/**
 * Role-protected media asset upload handler (images/videos).
 */
export async function uploadMediaHandler(req: Request, res: Response) {
  if (!req.file) {
    throw ApiError.badRequest("Please provide a media file (field name: 'file')");
  }

  const uploadResult = await storageService.upload(req.file, {
    category: "media",
    userId: req.user?.id,
  });

  logger.info(
    { userId: req.user?.id, key: uploadResult.key, url: uploadResult.url },
    "Media asset uploaded",
  );

  res.status(201).json(
    ApiResponse.created(uploadResult, "Media asset uploaded successfully"),
  );
}

/**
 * Delete an asset from storage (local disk or cloud).
 */
export async function deleteFileHandler(req: Request, res: Response) {
  const { fileKey } = req.body as { fileKey: string };

  await storageService.delete(fileKey);

  logger.info({ userId: req.user?.id, fileKey }, "Asset deleted via API");

  res.status(200).json(
    ApiResponse.success({ key: fileKey }, "Asset deleted successfully"),
  );
}
