/**
 * Storage & Upload Types and Contracts
 */

export const STORAGE_PROVIDERS = {
  LOCAL: "local",
  CLOUDINARY: "cloudinary",
  S3: "s3",
} as const;

export type StorageProviderType =
  (typeof STORAGE_PROVIDERS)[keyof typeof STORAGE_PROVIDERS];

export const UPLOAD_CATEGORIES = {
  AVATAR: "avatar",
  MEDIA: "media",
  DOCUMENT: "document",
} as const;

export type UploadCategory =
  (typeof UPLOAD_CATEGORIES)[keyof typeof UPLOAD_CATEGORIES];

/**
 * Standardized result returned by any Storage Provider after an upload
 */
export interface UploadResult {
  /**
   * Public URL to access the uploaded file
   * (e.g., http://localhost:5000/uploads/avatar_123.webp or https://res.cloudinary.com/...)
   */
  url: string;

  /**
   * Unique storage identifier / key used for file deletion or retrieval
   * (e.g., relative filename for local, or public_id for Cloudinary/S3)
   */
  key: string;

  /**
   * Stored filename
   */
  filename: string;

  /**
   * File size in bytes
   */
  size: number;

  /**
   * MIME type of the file
   */
  mimeType: string;

  /**
   * Active storage provider
   */
  provider: StorageProviderType;
}

/**
 * Metadata options passed to upload operations
 */
export interface UploadOptions {
  category?: UploadCategory;
  userId?: string;
  folder?: string;
}

/**
 * Entity representing an uploaded asset in the application
 */
export interface UploadedFile {
  id: string;
  url: string;
  key: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  category: UploadCategory;
  provider: StorageProviderType;
  userId?: string;
  createdAt: string;
}

/**
 * Result returned by file deletion operations
 */
export interface DeleteResult {
  success: boolean;
  key: string;
}
