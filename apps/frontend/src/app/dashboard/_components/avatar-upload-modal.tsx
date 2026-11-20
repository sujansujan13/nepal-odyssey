"use client";

import React, { useState } from "react";
import Image from "next/image";
import { User as UserIcon, CheckCircle2, Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { getAssetUrl, uploadAvatarApi } from "@/lib/api/upload.api";
import { useAuth } from "@/hooks/use-auth";
import type { UploadResult } from "@starter/types";

interface AvatarUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatarUrl?: string | null;
  userName: string;
}

export function AvatarUploadModal({
  isOpen,
  onClose,
  currentAvatarUrl,
  userName,
}: AvatarUploadModalProps) {
  const { updateUser, refreshUser } = useAuth();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [newAvatarPreview, setNewAvatarPreview] = useState<string | null>(null);

  const handleUploadSuccess = async (result: UploadResult) => {
    setNewAvatarPreview(result.url);
    setSuccessMessage("Avatar updated successfully!");

    // Optimistically update the UI in real-time
    updateUser({ avatarUrl: result.url });

    // Background sync with backend
    try {
      await refreshUser();
    } catch {
      // Ignore background refresh errors if state is already updated
    }

    // Auto-close modal after brief visual celebration
    setTimeout(() => {
      setSuccessMessage(null);
      setNewAvatarPreview(null);
      onClose();
    }, 1200);
  };

  const handleModalClose = () => {
    setSuccessMessage(null);
    setNewAvatarPreview(null);
    onClose();
  };

  const activeAvatarSrc = newAvatarPreview || currentAvatarUrl;
  const resolvedAvatarUrl = activeAvatarSrc ? getAssetUrl(activeAvatarSrc) : "";

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleModalClose}
      title="Update Profile Picture"
      description="Upload a high-resolution JPG, PNG, or WebP avatar (max 5MB)."
      maxWidth="md"
    >
      <div className="space-y-5">
        {/* Current vs New Avatar Comparison */}
        <div className="flex items-center gap-4 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800/80">
          <div className="relative h-14 w-14 rounded-full overflow-hidden bg-zinc-100 dark:bg-zinc-800 border-2 border-emerald-500/40 shrink-0 flex items-center justify-center">
            {resolvedAvatarUrl ? (
              <Image
                src={resolvedAvatarUrl}
                alt={userName}
                fill
                sizes="56px"
                className="object-cover"
                unoptimized
              />
            ) : (
              <UserIcon className="h-6 w-6 text-zinc-400 dark:text-zinc-500" />
            )}
          </div>

          <div className="min-w-0">
            <span className="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" /> Live Preview
            </span>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 truncate mt-0.5">
              {newAvatarPreview
                ? "New picture ready! Changes are applied instantly."
                : "Drag a new image below or browse your files."}
            </p>
          </div>
        </div>

        {/* Success Alert */}
        {successMessage && (
          <Alert variant="success" className="animate-in fade-in duration-150">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
              <span>{successMessage}</span>
            </div>
          </Alert>
        )}

        {/* Dropzone Upload Component */}
        <FileDropzone
          category="avatar"
          maxSizeBytes={5 * 1024 * 1024}
          onUpload={async (file) => {
            const res = await uploadAvatarApi(file);
            return res.upload;
          }}
          onSuccess={handleUploadSuccess}
        />

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-zinc-200 dark:border-zinc-800/60">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleModalClose}
            className="text-xs"
          >
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  );
}
