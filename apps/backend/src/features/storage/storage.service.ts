import { env } from "../../config/env.js";
import { logger } from "../../config/logger.js";
import type { StorageFileInput, StorageProvider } from "./storage.types.js";
import { LocalStorageProvider } from "./providers/local.provider.js";
import { CloudinaryStorageProvider } from "./providers/cloudinary.provider.js";
import type { UploadOptions, UploadResult } from "@starter/types";

class StorageService {
  private provider: StorageProvider;

  constructor() {
    this.provider = this.resolveProvider();
  }

  private resolveProvider(): StorageProvider {
    switch (env.STORAGE_PROVIDER) {
      case "cloudinary":
        logger.info("Storage driver initialized: Cloudinary (Cloud)");
        return new CloudinaryStorageProvider();

      case "local":
      default:
        logger.info("Storage driver initialized: Local Disk (apps/backend/uploads)");
        return new LocalStorageProvider();
    }
  }

  /**
   * Uploads an asset using the active configured storage provider
   */
  async upload(
    file: StorageFileInput,
    options?: UploadOptions,
  ): Promise<UploadResult> {
    return this.provider.upload(file, options);
  }

  /**
   * Deletes an asset from the active configured storage provider
   */
  async delete(fileKey: string): Promise<void> {
    return this.provider.delete(fileKey);
  }
}

// Singleton storage service export
export const storageService = new StorageService();
