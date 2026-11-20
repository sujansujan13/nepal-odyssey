import type { UploadResult, UploadOptions } from "@starter/types";

/**
 * Decoupled file payload contract.
 * Compatible with Express.Multer.File, pure Buffers, and other upload handlers.
 */
export interface StorageFileInput {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
  fieldname?: string;
  encoding?: string;
}

/**
 * Storage Provider Interface (Strategy Pattern)
 * Any storage driver (local, Cloudinary, S3) must implement this contract.
 */
export interface StorageProvider {
  /**
   * Upload a file buffer and return standardized metadata with accessible URL
   */
  upload(
    file: StorageFileInput,
    options?: UploadOptions,
  ): Promise<UploadResult>;

  /**
   * Delete an asset from storage using its identifier / key
   */
  delete(fileKey: string): Promise<void>;
}
