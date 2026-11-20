"use client";

import React, { useState, useRef, useCallback } from "react";
import {
  UploadCloud,
  FileImage,
  FileVideo,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { validateFileConstraints, type UploadCategoryInput } from "@starter/validations";

export interface FileDropzoneProps {
  category?: UploadCategoryInput;
  accept?: string;
  maxSizeBytes?: number;
  label?: string;
  hint?: string;
  className?: string;
  disabled?: boolean;
  onFileSelect?: (file: File) => void;
  onUpload?: (file: File) => Promise<any>;
  onSuccess?: (result: any) => void;
  onError?: (error: Error) => void;
  initialPreviewUrl?: string;
}

export function FileDropzone({
  category = "media",
  accept,
  maxSizeBytes,
  label = "Upload File",
  hint,
  className,
  disabled = false,
  onFileSelect,
  onUpload,
  onSuccess,
  onError,
  initialPreviewUrl,
}: FileDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialPreviewUrl || null);
  const [progress, setProgress] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Default hints based on category
  const defaultHint =
    hint ||
    (category === "avatar"
      ? "PNG, JPG, WebP or GIF up to 5MB"
      : category === "document"
        ? "PDF document up to 20MB"
        : "Images (up to 10MB) or Videos (up to 50MB)");

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const processFile = useCallback(
    async (file: File) => {
      setErrorMsg(null);
      setIsSuccess(false);

      // 1. Client-side validation against shared constraints
      const validation = validateFileConstraints(file.type, file.size, category);
      if (!validation.valid) {
        setErrorMsg(validation.error || "File validation failed");
        return;
      }

      setSelectedFile(file);

      // 2. Generate instant local thumbnail preview
      if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
        const objectUrl = URL.createObjectURL(file);
        setPreviewUrl(objectUrl);
      } else {
        setPreviewUrl(null);
      }

      onFileSelect?.(file);

      // 3. Optional automatic upload trigger if onUpload is supplied
      if (onUpload) {
        try {
          setProgress(10);
          const result = await onUpload(file);
          setProgress(100);
          setIsSuccess(true);
          onSuccess?.(result);
        } catch (err: any) {
          setErrorMsg(err.response?.data?.message || err.message || "Upload failed");
          onError?.(err);
        } finally {
          setTimeout(() => setProgress(null), 800);
        }
      }
    },
    [category, onFileSelect, onUpload, onSuccess, onError],
  );

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (disabled) return;

    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    setPreviewUrl(initialPreviewUrl || null);
    setErrorMsg(null);
    setIsSuccess(false);
    setProgress(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className={cn("w-full space-y-2", className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={() => !disabled && fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled) {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative group flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 transition-all duration-300 cursor-pointer overflow-hidden outline-none",
          // Idle State
          "border-zinc-300 dark:border-neutral-700/80 bg-zinc-50/50 dark:bg-neutral-900/40 hover:bg-zinc-100/80 dark:hover:bg-neutral-900/80 hover:border-zinc-400 dark:hover:border-neutral-500",
          // Drag Over State
          isDragOver &&
            "border-emerald-500 bg-emerald-500/10 ring-4 ring-emerald-500/20 scale-[1.01]",
          // Disabled State
          disabled && "opacity-50 cursor-not-allowed pointer-events-none",
          // Error State
          errorMsg && "border-red-500/80 bg-red-500/5",
          // Success State
          isSuccess && "border-emerald-500/80 bg-emerald-500/5",
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={
            accept ||
            (category === "avatar"
              ? "image/jpeg,image/png,image/webp,image/gif"
              : category === "document"
                ? "application/pdf"
                : "image/*,video/*")
          }
          className="hidden"
          disabled={disabled}
          onChange={handleFileInputChange}
        />

        {/* --- Content Area --- */}
        {previewUrl ? (
          // Preview Card
          <div className="relative w-full flex flex-col items-center gap-3">
            <div className="relative group/preview rounded-xl overflow-hidden border border-neutral-700/80 bg-neutral-950/80 max-h-56 shadow-2xl flex items-center justify-center">
              {selectedFile?.type.startsWith("video/") ? (
                <video
                  src={previewUrl}
                  controls
                  className="max-h-56 max-w-full rounded-xl object-contain"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt="Asset Preview"
                  className="max-h-56 max-w-full rounded-xl object-contain transition-transform duration-300 group-hover/preview:scale-105"
                />
              )}

              {/* Remove Overlay Button */}
              <button
                type="button"
                onClick={handleClear}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-neutral-900/90 text-neutral-300 hover:text-white hover:bg-red-600 transition-colors shadow-lg"
                title="Remove file"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* File Details Badge */}
            {selectedFile && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-800/80 border border-neutral-700/60 text-xs text-neutral-300 font-medium">
                <span className="truncate max-w-[200px]">{selectedFile.name}</span>
                <span className="text-neutral-500">•</span>
                <span className="text-emerald-400">{formatFileSize(selectedFile.size)}</span>
              </div>
            )}
          </div>
        ) : (
          // Standard Dropzone Prompt
          <div className="flex flex-col items-center text-center space-y-3 py-2">
            <div
              className={cn(
                "p-3.5 rounded-2xl border transition-transform duration-300 group-hover:scale-110",
                isDragOver
                  ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                  : "bg-zinc-100 dark:bg-neutral-800/60 border-zinc-200 dark:border-neutral-700 text-zinc-500 dark:text-neutral-400 group-hover:text-zinc-800 dark:group-hover:text-neutral-200 group-hover:border-zinc-300 dark:group-hover:border-neutral-600",
              )}
            >
              {category === "avatar" ? (
                <FileImage className="h-7 w-7" />
              ) : category === "document" ? (
                <FileText className="h-7 w-7" />
              ) : (
                <UploadCloud className="h-7 w-7" />
              )}
            </div>

            <div className="space-y-1">
              <p className="text-sm font-semibold text-zinc-800 dark:text-neutral-200">
                <span className="text-emerald-500 dark:text-emerald-400 hover:underline">Click to browse</span> or drag and drop
              </p>
              <p className="text-xs text-zinc-500">{defaultHint}</p>
            </div>
          </div>
        )}

        {/* --- Progress Bar Overlay --- */}
        {progress !== null && (
          <div className="absolute inset-x-0 bottom-0 h-1.5 bg-neutral-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      {/* --- Status Feedback Messages --- */}
      {errorMsg && (
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 animate-in fade-in slide-in-from-top-1">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isSuccess && (
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 animate-in fade-in slide-in-from-top-1">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Asset uploaded successfully!</span>
        </div>
      )}
    </div>
  );
}
