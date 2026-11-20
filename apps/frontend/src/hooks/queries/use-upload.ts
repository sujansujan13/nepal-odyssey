import { useMutation } from "@tanstack/react-query";
import {
  uploadAvatarApi,
  uploadMediaApi,
  deleteAssetApi,
  type UploadProgressCallback,
  type UploadAvatarResponse,
} from "@/lib/api/upload.api";
import type { UploadResult } from "@starter/types";

/**
 * Mutation hook for updating the user's avatar image
 */
export function useUploadAvatarMutation(onProgress?: UploadProgressCallback) {
  return useMutation<UploadAvatarResponse, Error, File>({
    mutationFn: (file: File) => uploadAvatarApi(file, onProgress),
  });
}

/**
 * Mutation hook for uploading general media assets (images, videos)
 */
export function useUploadMediaMutation(onProgress?: UploadProgressCallback) {
  return useMutation<UploadResult, Error, File>({
    mutationFn: (file: File) => uploadMediaApi(file, onProgress),
  });
}

/**
 * Mutation hook for deleting assets from storage
 */
export function useDeleteAssetMutation() {
  return useMutation<void, Error, string>({
    mutationFn: (fileKey: string) => deleteAssetApi(fileKey),
  });
}
