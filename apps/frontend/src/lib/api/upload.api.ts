import { api } from "./client";
import type { UploadResult } from "@starter/types";

export interface UploadProgressCallback {
  (percentage: number): void;
}

export interface UploadAvatarResponse {
  user: {
    id: string;
    name: string;
    email: string;
    avatarUrl: string;
  };
  upload: UploadResult;
}

/**
 * Normalizes an asset path into a fully qualified URL.
 * Converts local relative paths (/uploads/...) to backend origin (http://localhost:5000/uploads/...).
 * Keeps Cloudinary / external CDN URLs intact.
 */
export function getAssetUrl(pathOrUrl?: string | null): string {
  if (!pathOrUrl) return "";
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  return `${apiBase.replace(/\/$/, "")}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

/**
 * Upload profile avatar image with progress tracking
 */
export async function uploadAvatarApi(
  file: File,
  onProgress?: UploadProgressCallback,
): Promise<UploadAvatarResponse> {
  const formData = new FormData();
  formData.append("avatar", file);

  const response = await api.post<{ success: boolean; data: UploadAvatarResponse; message: string }>(
    "/api/uploads/avatar",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total && onProgress) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percent);
        }
      },
    },
  );

  return response.data.data;
}

/**
 * Upload general media asset (Images/Videos) with progress tracking
 */
export async function uploadMediaApi(
  file: File,
  onProgress?: UploadProgressCallback,
): Promise<UploadResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post<{ success: boolean; data: UploadResult; message: string }>(
    "/api/uploads/media",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total && onProgress) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percent);
        }
      },
    },
  );

  return response.data.data;
}

/**
 * Upload multiple media assets concurrently using client-side fan-out.
 * Each file is uploaded via its own multiplexed HTTP stream with individual progress tracking.
 */
export async function uploadMultipleMediaApi(
  files: File[],
  onFileProgress?: (completedCount: number, totalCount: number) => void,
): Promise<UploadResult[]> {
  let completed = 0;
  const total = files.length;

  const uploadPromises = files.map(async (file) => {
    const result = await uploadMediaApi(file);
    completed += 1;
    onFileProgress?.(completed, total);
    return result;
  });

  return Promise.all(uploadPromises);
}

/**
 * Delete an asset from storage using its storage key
 */
export async function deleteAssetApi(fileKey: string): Promise<void> {
  await api.delete("/api/uploads", {
    data: { fileKey },
  });
}
