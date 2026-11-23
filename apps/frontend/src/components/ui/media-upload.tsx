"use client";

import React, { useState, useRef, useCallback } from "react";
import {
  UploadCloud,
  Image as ImageIcon,
  Link as LinkIcon,
  X,
  Trash2,
  Plus,
  CheckCircle2,
  Layers,
  Sparkles,
  Maximize2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { uploadMediaApi, uploadMultipleMediaApi, getAssetUrl } from "@/lib/api/upload.api";
import { toast } from "sonner";

export type MediaConfiguration = "thumbnail" | "hero" | "gallery";

export interface MediaUploadProps {
  /** Current media configuration preset */
  configuration?: MediaConfiguration;
  /** Whether the operator/user can switch between configurations */
  allowConfigurationSelect?: boolean;
  /** Callback fired when user switches configuration mode */
  onConfigurationChange?: (config: MediaConfiguration) => void;
  /** Value for single image (thumbnail/hero) or array of images (gallery) */
  value?: string | string[];
  /** Change handler called with string (single) or string[] (gallery) */
  onChange?: (value: string | string[]) => void;
  /** Dynamic label text */
  label?: string;
  /** Required field indicator */
  required?: boolean;
  /** Helper explanation text */
  helperText?: string;
  /** Error message */
  error?: string;
  /** Max files allowed when in gallery mode */
  maxGalleryFiles?: number;
  /** Wrapper class */
  className?: string;
  /** Disable interactions */
  disabled?: boolean;
}

const CONFIG_OPTIONS = [
  { id: "thumbnail" as const, label: "Square Thumbnail", aspect: "1:1 Aspect Ratio", icon: ImageIcon },
  { id: "hero" as const, label: "Hero Banner", aspect: "16:9 Cinematic", icon: Layers },
  { id: "gallery" as const, label: "Photo Gallery", aspect: "Multi-Image Grid", icon: Sparkles },
];

/**
 * MediaUpload Component
 * 
 * Production-grade media component supporting 3 distinct configurations:
 * 1. Thumbnail (1:1 square): Avatars, compact card images, badges.
 * 2. Hero Image (16:9 cinematic): Wide expedition covers, destination banners.
 * 3. Gallery (Multi-image): Himalayan photo arrays, camp pictures.
 * 
 * Features:
 * - Dynamic configuration selector tab bar.
 * - Dual source modes: Local file drop/browse AND Direct Web URL pasting.
 * - Interactive lightbox preview modal.
 * - Single-image & array outputs for React Hook Form integration.
 */
export function MediaUpload({
  configuration: initialConfig = "hero",
  allowConfigurationSelect = true,
  onConfigurationChange,
  value,
  onChange,
  label,
  required,
  helperText,
  error,
  maxGalleryFiles = 8,
  className,
  disabled = false,
}: MediaUploadProps) {
  const [config, setConfig] = useState<MediaConfiguration>(initialConfig);
  const [activeTab, setActiveTab] = useState<"upload" | "url">("upload");
  const [urlInput, setUrlInput] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewModalUrl, setPreviewModalUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync internal config if controlled from outside
  const currentConfig = onConfigurationChange ? initialConfig : config;

  const handleConfigSelect = (newConfig: MediaConfiguration) => {
    setConfig(newConfig);
    onConfigurationChange?.(newConfig);
  };

  // Normalize current images based on configuration, and resolve relative paths for display
  const rawSingle = typeof value === "string" ? value : Array.isArray(value) ? value[0] || "" : "";
  const singleImage = rawSingle ? getAssetUrl(rawSingle) : "";
  const galleryImages: string[] = Array.isArray(value)
    ? value
    : typeof value === "string" && value.trim()
      ? [value]
      : [];

  const handleApplySingleUrl = () => {
    if (!urlInput.trim()) return;
    onChange?.(urlInput.trim());
    setUrlInput("");
  };

  const handleAddGalleryUrl = () => {
    if (!urlInput.trim()) return;
    const updated = [...galleryImages, urlInput.trim()];
    onChange?.(updated);
    setUrlInput("");
  };

  const handleRemoveGalleryImage = (indexToRemove: number) => {
    const updated = galleryImages.filter((_, idx) => idx !== indexToRemove);
    onChange?.(updated);
  };

  const handleRemoveSingleImage = () => {
    onChange?.("");
  };

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ completed: number; total: number } | null>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || disabled || isUploading) return;

    const validFiles = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (validFiles.length === 0) {
      toast.error("Please select valid image files.");
      return;
    }

    setIsUploading(true);

    if (currentConfig === "gallery") {
      try {
        setUploadProgress({ completed: 0, total: validFiles.length });
        const uploadedResults = await uploadMultipleMediaApi(validFiles, (completed, total) => {
          setUploadProgress({ completed, total });
        });
        const newUrls = uploadedResults.map((r) => r.url);
        const combined = [...galleryImages, ...newUrls].slice(0, maxGalleryFiles);
        onChange?.(combined);
        toast.success(`Successfully uploaded ${newUrls.length} gallery image(s).`);
      } catch (err: any) {
        toast.error(err?.message || "Failed to upload gallery images.");
      } finally {
        setIsUploading(false);
        setUploadProgress(null);
      }
    } else {
      const file = validFiles[0];
      try {
        const uploadToast = toast.loading(`Uploading ${file.name}...`);
        const result = await uploadMediaApi(file);
        onChange?.(result.url);
        toast.success("Image uploaded successfully.", { id: uploadToast });
      } catch (err: any) {
        toast.error(err?.message || "Failed to upload image.");
      } finally {
        setIsUploading(false);
      }
    }
  };

  return (
    <div className={cn("w-full space-y-3 text-left", className)}>
      {/* Label and Configuration Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {label && (
          <label className="block text-xs font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-300 font-semibold select-none">
            {label}
            {required && <span className="text-rose-500 ml-1 font-sans">*</span>}
          </label>
        )}

        {/* Configuration Pills */}
        {allowConfigurationSelect && (
          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/80 p-0.5 rounded-xl border border-zinc-200 dark:border-zinc-700/80 text-xs font-mono">
            {CONFIG_OPTIONS.map((item) => {
              const isSelected = currentConfig === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleConfigSelect(item.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all",
                    isSelected
                      ? "bg-white dark:bg-zinc-900 text-amber-500 font-bold shadow-xs border border-zinc-200/50 dark:border-zinc-700/50"
                      : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white",
                  )}
                >
                  <Icon className="h-3 w-3" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Container */}
      <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 overflow-hidden shadow-xs">
        {/* Source Switcher: Upload File vs CDN/Direct URL */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-50 dark:bg-zinc-950/60 border-b border-zinc-200 dark:border-zinc-800 text-xs font-mono">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("upload")}
              className={cn(
                "flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors",
                activeTab === "upload"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white font-bold shadow-xs"
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white",
              )}
            >
              <UploadCloud className="h-3.5 w-3.5" />
              <span>File Upload</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("url")}
              className={cn(
                "flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors",
                activeTab === "url"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white font-bold shadow-xs"
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white",
              )}
            >
              <LinkIcon className="h-3.5 w-3.5" />
              <span>Direct URL</span>
            </button>
          </div>

          <span className="text-[10px] text-zinc-400 font-mono hidden sm:inline">
            Preset: <strong className="text-amber-500 uppercase">{currentConfig}</strong>
          </span>
        </div>

        {/* Tab Body */}
        <div className="p-4">
          {/* Direct URL Input Mode */}
          {activeTab === "url" && (
            <div className="flex gap-2 mb-4">
              <input
                type="url"
                disabled={disabled}
                placeholder="Paste Unsplash, Cloudinary, or image URL..."
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    currentConfig === "gallery" ? handleAddGalleryUrl() : handleApplySingleUrl();
                  }
                }}
                className="flex-1 h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs font-mono text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
              <button
                type="button"
                disabled={!urlInput.trim() || disabled}
                onClick={currentConfig === "gallery" ? handleAddGalleryUrl : handleApplySingleUrl}
                className="px-4 h-10 rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 disabled:opacity-50 transition-colors"
              >
                {currentConfig === "gallery" ? "Add to Gallery" : "Apply URL"}
              </button>
            </div>
          )}

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple={currentConfig === "gallery"}
            disabled={disabled}
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />

          {/* Configuration View: THUMBNAIL (1:1) */}
          {currentConfig === "thumbnail" && (
            <div className="flex items-center gap-6">
              {singleImage ? (
                <div className="relative h-28 w-28 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-700 shadow-md group shrink-0">
                  <img
                    src={singleImage}
                    alt="Thumbnail preview"
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewModalUrl(singleImage)}
                      className="p-1 rounded-full bg-white/20 text-white hover:bg-white/40"
                      title="Enlarge preview"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveSingleImage}
                      className="p-1 rounded-full bg-rose-500/80 text-white hover:bg-rose-600"
                      title="Remove image"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragOver(false);
                    handleFiles(e.dataTransfer.files);
                  }}
                  className={cn(
                    "h-28 w-28 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-1.5 text-zinc-400 hover:text-amber-500 hover:border-amber-500 transition-all shrink-0 cursor-pointer",
                    isDragOver
                      ? "border-amber-500 bg-amber-500/5 text-amber-500"
                      : "border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950/40",
                  )}
                >
                  <UploadCloud className="h-6 w-6" />
                  <span className="text-[10px] font-mono font-bold">1:1 Square</span>
                </button>
              )}

              <div className="space-y-1 text-xs">
                <div className="font-bold text-zinc-900 dark:text-white">Square Aspect Format</div>
                <p className="text-zinc-500 text-[11px] leading-relaxed max-w-sm">
                  Recommended for expedition leader portraits, partner crests, and catalog card thumbnails (500x500px).
                </p>
                {singleImage && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[11px] font-mono text-amber-600 dark:text-amber-400 font-bold hover:underline inline-block pt-1"
                  >
                    Replace Image
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Configuration View: HERO BANNER (16:9) */}
          {currentConfig === "hero" && (
            <div>
              {singleImage ? (
                <div className="relative h-56 sm:h-64 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-700 shadow-md group">
                  <img
                    src={singleImage}
                    alt="Hero banner preview"
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent flex items-end justify-between p-4">
                    <span className="text-xs font-mono text-amber-400 font-bold uppercase tracking-wider bg-zinc-950/70 backdrop-blur-md px-2.5 py-1 rounded-lg">
                      16:9 Cinematic Hero
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewModalUrl(singleImage)}
                        className="p-2 rounded-xl bg-white/20 text-white hover:bg-white/40 backdrop-blur-md transition-colors"
                        title="Enlarge banner"
                      >
                        <Maximize2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-xl bg-white/20 text-white hover:bg-white/40 backdrop-blur-md text-xs font-mono font-semibold transition-colors"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveSingleImage}
                        className="p-2 rounded-xl bg-rose-500/80 text-white hover:bg-rose-600 backdrop-blur-md transition-colors"
                        title="Remove banner"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragOver(false);
                    handleFiles(e.dataTransfer.files);
                  }}
                  className={cn(
                    "h-48 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 text-center p-6 cursor-pointer transition-all",
                    isDragOver
                      ? "border-amber-500 bg-amber-500/5 text-amber-500"
                      : "border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950/40 text-zinc-400 hover:border-amber-500 hover:text-amber-500",
                  )}
                >
                  <UploadCloud className="h-8 w-8" />
                  <div>
                    <span className="text-xs font-bold font-sans text-zinc-900 dark:text-white block">
                      Click to browse or drag & drop high-resolution hero photo
                    </span>
                    <span className="text-[11px] font-mono text-zinc-500 block mt-1">
                      16:9 or 21:9 landscape format • 1920x1080px recommended
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Configuration View: GALLERY (Multi-Image Grid) */}
          {currentConfig === "gallery" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {galleryImages.map((imgUrl, index) => (
                  <div
                    key={index}
                    className="relative aspect-4/3 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 group shadow-xs"
                  >
                    <img
                      src={getAssetUrl(imgUrl)}
                      alt={`Gallery item ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-zinc-950/70 text-[9px] font-mono text-zinc-300">
                      #{index + 1}
                    </div>
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewModalUrl(getAssetUrl(imgUrl))}
                        className="p-1 rounded-full bg-white/20 text-white hover:bg-white/40"
                        title="Enlarge"
                      >
                        <Maximize2 className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveGalleryImage(index)}
                        className="p-1 rounded-full bg-rose-500/80 text-white hover:bg-rose-600"
                        title="Remove photo"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}

                {/* Add Photo Slot */}
                {galleryImages.length < maxGalleryFiles && (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-4/3 rounded-xl border-2 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-amber-500 text-zinc-400 hover:text-amber-500 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer bg-zinc-50 dark:bg-zinc-950/30"
                  >
                    <Plus className="h-5 w-5" />
                    <span className="text-[10px] font-mono font-bold">Add Photo</span>
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 pt-1">
                <span>
                  {galleryImages.length} / {maxGalleryFiles} photos uploaded
                </span>
                {galleryImages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onChange?.([])}
                    className="text-rose-500 hover:underline"
                  >
                    Clear All Photos
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      {/* Helper Text */}
      {helperText && !error && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-normal">
          {helperText}
        </p>
      )}

      {/* Lightbox Preview Modal */}
      {previewModalUrl && (
        <div
          onClick={() => setPreviewModalUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 cursor-zoom-out"
        >
          <div className="relative max-w-4xl max-h-[85vh] overflow-hidden rounded-2xl shadow-2xl">
            <img
              src={previewModalUrl}
              alt="Enlarged preview"
              className="w-full h-full object-contain"
            />
            <button
              type="button"
              onClick={() => setPreviewModalUrl(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-zinc-950/70 text-white hover:bg-zinc-950 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
