import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { STORAGE_PROVIDERS, type UploadOptions, type UploadResult } from "@starter/types";
import type { StorageFileInput, StorageProvider } from "../storage.types.js";
import { env } from "../../../config/env.js";
import { logger } from "../../../config/logger.js";
import { ApiError } from "../../../errors/api-error.js";

export class CloudinaryStorageProvider implements StorageProvider {
  constructor() {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
  }

  async upload(
    file: StorageFileInput,
    options?: UploadOptions,
  ): Promise<UploadResult> {
    if (!file || !file.buffer) {
      throw ApiError.badRequest("Invalid file buffer for Cloudinary upload");
    }

    const category = options?.category || "media";
    const folder = options?.folder || `starter/${category}`;

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "auto", // Automatically detects images, videos, and raw documents
          // For images, apply automatic format conversion (WebP/AVIF) and quality optimization
          transformation:
            file.mimetype.startsWith("image/")
              ? [{ quality: "auto", fetch_format: "auto" }]
              : undefined,
        },
        (error, result: UploadApiResponse | undefined) => {
          if (error || !result) {
            logger.error({ error }, "Cloudinary upload failed");
            return reject(ApiError.internal("Cloud media upload failed"));
          }

          logger.info(
            { publicId: result.public_id, url: result.secure_url },
            "Asset uploaded to Cloudinary successfully",
          );

          resolve({
            url: result.secure_url,
            key: result.public_id,
            filename: `${result.public_id}.${result.format || "bin"}`,
            size: result.bytes,
            mimeType: file.mimetype,
            provider: STORAGE_PROVIDERS.CLOUDINARY,
          });
        },
      );

      uploadStream.end(file.buffer);
    });
  }

  async delete(fileKey: string): Promise<void> {
    if (!fileKey) return;

    try {
      const result = await cloudinary.uploader.destroy(fileKey, {
        invalidate: true, // Invalidate CDN cache
      });

      logger.info({ fileKey, result }, "Cloudinary asset deleted");
    } catch (error) {
      logger.error({ error, fileKey }, "Failed to delete Cloudinary asset");
      throw ApiError.internal("Failed to delete cloud asset");
    }
  }
}
