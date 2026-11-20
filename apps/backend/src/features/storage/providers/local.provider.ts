import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { STORAGE_PROVIDERS, type UploadOptions, type UploadResult } from "@starter/types";
import type { StorageFileInput, StorageProvider } from "../storage.types.js";
import { logger } from "../../../config/logger.js";
import { ApiError } from "../../../errors/api-error.js";

export class LocalStorageProvider implements StorageProvider {
  private uploadDir: string;

  constructor(customDir?: string) {
    this.uploadDir = customDir
      ? path.resolve(process.cwd(), customDir)
      : path.resolve(process.cwd(), "uploads");
    
    // Ensure root upload directory exists on initialization
    this.ensureDirectory().catch((err) => {
      logger.error({ err }, "Failed to initialize local uploads directory");
    });
  }

  private async ensureDirectory(targetDir: string = this.uploadDir): Promise<void> {
    if (!existsSync(targetDir)) {
      await fs.mkdir(targetDir, { recursive: true });
    }
  }

  async upload(
    file: StorageFileInput,
    options?: UploadOptions,
  ): Promise<UploadResult> {
    if (!file || !file.buffer) {
      throw ApiError.badRequest("Invalid file buffer received for local upload");
    }

    const category = options?.category || "media";
    const categoryDir = path.join(this.uploadDir, category);
    await this.ensureDirectory(categoryDir);

    // Sanitize extension and construct unique collision-free filename
    const ext = path.extname(file.originalname).toLowerCase() || this.getExtensionFromMime(file.mimetype);
    const uniqueId = crypto.randomUUID().slice(0, 10);
    const sanitizedFilename = `${category}_${Date.now()}_${uniqueId}${ext}`;
    const destinationPath = path.join(categoryDir, sanitizedFilename);

    // Write file to disk
    await fs.writeFile(destinationPath, file.buffer);

    logger.info(
      {
        filename: sanitizedFilename,
        size: file.size,
        category,
        path: destinationPath,
      },
      "File saved to local storage",
    );

    // Key includes subfolder for precise deletion later (e.g. "avatar/avatar_123.webp")
    const storageKey = `${category}/${sanitizedFilename}`;

    return {
      url: `/uploads/${storageKey}`,
      key: storageKey,
      filename: sanitizedFilename,
      size: file.size,
      mimeType: file.mimetype,
      provider: STORAGE_PROVIDERS.LOCAL,
    };
  }

  async delete(fileKey: string): Promise<void> {
    if (!fileKey) return;

    // Strict security check: prevent directory traversal attacks
    const cleanKey = fileKey.replace(/^\/+/, "");
    const absolutePath = path.resolve(this.uploadDir, cleanKey);

    // Ensure the target is strictly inside this.uploadDir and no directory traversal
    if (fileKey.includes("..") || !absolutePath.startsWith(this.uploadDir)) {
      throw ApiError.forbidden("Access denied: Invalid file path traversal detected");
    }

    try {
      if (existsSync(absolutePath)) {
        await fs.unlink(absolutePath);
        logger.info({ fileKey }, "Local file deleted successfully");
      }
    } catch (error) {
      logger.error({ error, fileKey }, "Failed to delete local file");
      throw ApiError.internal("Failed to delete local asset");
    }
  }

  private getExtensionFromMime(mimeType: string): string {
    const map: Record<string, string> = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
      "image/gif": ".gif",
      "video/mp4": ".mp4",
      "video/webm": ".webm",
      "video/quicktime": ".mov",
      "application/pdf": ".pdf",
    };
    return map[mimeType] || ".bin";
  }
}
