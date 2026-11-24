"use client";

import React, { useState, useRef } from "react";
import type { Editor } from "@tiptap/react";
import { Upload, ExternalLink, X, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { uploadMediaApi, getAssetUrl } from "@/lib/api/upload.api";
import { toast } from "sonner";

interface MediaModalProps {
  type: "image" | "video";
  editor: Editor | null;
  onClose: () => void;
}

export function MediaModal({ type, editor, onClose }: MediaModalProps) {
  // Image state
  const [imageTab, setImageTab] = useState<"upload" | "url">("upload");
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Video state
  const [videoUrl, setVideoUrl] = useState("");

  if (!editor) return null;

  // ---------------- IMAGE HANDLERS ----------------
  const handleUploadImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size exceeds 10MB limit");
      return;
    }

    try {
      setIsUploadingImage(true);
      const res = await uploadMediaApi(file);
      const fullUrl = getAssetUrl(res.url);

      editor.chain().focus().setImage({ src: fullUrl, alt: imageAlt || file.name }).run();
      toast.success("Image uploaded and inserted successfully");
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to upload image";
      toast.error(msg);
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleInsertImageUrl = () => {
    if (!imageUrl.trim()) return;
    const fullUrl = getAssetUrl(imageUrl.trim());
    editor.chain().focus().setImage({ src: fullUrl, alt: imageAlt.trim() }).run();
    onClose();
  };

  // ---------------- VIDEO HANDLERS ----------------
  const handleInsertVideo = () => {
    if (!videoUrl.trim()) return;
    const url = videoUrl.trim();

    if (url.includes("youtube.com") || url.includes("youtu.be")) {
      editor.commands.setYoutubeVideo({
        src: url,
        width: 640,
        height: 360,
      });
      toast.success("YouTube video embedded");
    } else {
      editor
        .chain()
        .focus()
        .insertContent(
          `<div class="my-4 aspect-video w-full max-w-2xl mx-auto rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-md">
            <iframe src="${url}" class="w-full h-full" allowfullscreen frameborder="0"></iframe>
          </div><p></p>`,
        )
        .run();
      toast.success("Video player embedded");
    }

    onClose();
  };

  // ================= VIDEO MODAL =================
  if (type === "video") {
    return (
      <div className="p-3 bg-zinc-100 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 animate-in fade-in slide-in-from-top-1 duration-150">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-xl">
          <input
            type="url"
            placeholder="Paste YouTube or web video link (e.g. https://www.youtube.com/watch?v=...)..."
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleInsertVideo();
              }
            }}
            autoFocus
            className="flex-1 text-xs font-mono px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleInsertVideo}
              disabled={!videoUrl.trim()}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-zinc-950 text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>Embed Video</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ================= IMAGE MODAL =================
  return (
    <div className="p-3 bg-zinc-100 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 animate-in fade-in slide-in-from-top-1 duration-150">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1 bg-zinc-200/60 dark:bg-zinc-800 p-0.5 rounded-lg text-xs">
          <button
            type="button"
            onClick={() => setImageTab("upload")}
            className={cn(
              "px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 font-medium cursor-pointer",
              imageTab === "upload"
                ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs"
                : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white",
            )}
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload from PC</span>
          </button>
          <button
            type="button"
            onClick={() => setImageTab("url")}
            className={cn(
              "px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 font-medium cursor-pointer",
              imageTab === "url"
                ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs"
                : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white",
            )}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Image URL</span>
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {imageTab === "upload" ? (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* File input must NOT have a value prop to stay safely uncontrolled */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleUploadImageFile}
            disabled={isUploadingImage}
            className="hidden"
            id="tiptap-image-file-input"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploadingImage}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-zinc-950 text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            {isUploadingImage ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Uploading to server...</span>
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                <span>Choose file from your computer</span>
              </>
            )}
          </button>
          <input
            type="text"
            placeholder="Optional alt description..."
            value={imageAlt}
            onChange={(e) => setImageAlt(e.target.value)}
            className="text-xs px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white flex-1"
          />
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="url"
            placeholder="Paste direct image URL (https://...)..."
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleInsertImageUrl();
              }
            }}
            className="flex-1 text-xs px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
          />
          <input
            type="text"
            placeholder="Alt description..."
            value={imageAlt}
            onChange={(e) => setImageAlt(e.target.value)}
            className="text-xs px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white sm:w-44"
          />
          <button
            type="button"
            onClick={handleInsertImageUrl}
            disabled={!imageUrl.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-zinc-950 text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            <Check className="h-4 w-4" />
            <span>Insert</span>
          </button>
        </div>
      )}
    </div>
  );
}
