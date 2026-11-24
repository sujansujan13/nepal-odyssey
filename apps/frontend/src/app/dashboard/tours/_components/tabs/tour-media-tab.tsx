"use client";

import React from "react";
import { useFormContext, Controller } from "react-hook-form";
import {
  TextArea,
  MediaUpload,
  RichTextEditor,
  ListInput,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui";
import { Image as ImageIcon } from "lucide-react";
import type { TourFormData } from "../tour-form.types";

export function TourMediaTab() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<TourFormData>();

  return (
    <div className="space-y-6">
      {/* Visual Media Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-violet-500">
            <ImageIcon className="h-5 w-5" />
            <CardTitle>Media & Visual Dossier</CardTitle>
          </div>
          <CardDescription>
            Hero panoramic cover photograph and high-resolution gallery photography.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Hero Banner Cover */}
          <Controller
            name="coverImage"
            control={control}
            rules={{ required: "Cover image is required" }}
            render={({ field }) => (
              <MediaUpload
                label="Hero Cover Photograph (16:9 Banner)"
                required
                configuration="hero"
                allowConfigurationSelect={false}
                value={field.value}
                onChange={(val) => field.onChange(typeof val === "string" ? val : val[0] || "")}
                error={errors.coverImage?.message}
                helperText="Used as the panoramic header at the top of the expedition detail page."
              />
            )}
          />

          {/* Compact Card Thumbnail */}
          <Controller
            name="thumbnailImage"
            control={control}
            rules={{ required: "Thumbnail image is required" }}
            render={({ field }) => (
              <MediaUpload
                label="Listing Thumbnail Photograph (1:1 / 4:3 Crop)"
                required
                configuration="thumbnail"
                allowConfigurationSelect={false}
                value={field.value}
                onChange={(val) => field.onChange(typeof val === "string" ? val : val[0] || "")}
                error={errors.thumbnailImage?.message}
                helperText="Used on catalog cards, itinerary previews, and search results."
              />
            )}
          />

          {/* Multi-Image Gallery with Concurrent Fan-out Upload */}
          <Controller
            name="galleryImages"
            control={control}
            render={({ field }) => (
              <MediaUpload
                label="Expedition Photo Gallery"
                configuration="gallery"
                allowConfigurationSelect={false}
                value={field.value}
                onChange={(val) => field.onChange(Array.isArray(val) ? val : [val].filter(Boolean))}
                maxGalleryFiles={12}
                helperText="Select or drop multiple photos at once. They will upload concurrently with multiplexed streams."
              />
            )}
          />
        </CardContent>
      </Card>

      {/* Narrative & Editorial Card */}
      <Card>
        <CardHeader>
          <CardTitle>Editorial Narrative & Overview</CardTitle>
          <CardDescription>
            Craft the high-converting teaser synopsis and comprehensive terrain description.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <TextArea
            label="Brief Teaser Synopsis"
            rows={3}
            showCount
            maxLength={400}
            required
            placeholder="A short, evocative 2-3 sentence overview shown on search cards and catalog previews..."
            error={errors.overview?.message}
            {...register("overview", {
              required: "Overview is required",
              minLength: { value: 30, message: "Overview must be at least 30 characters" },
            })}
          />

          <Controller
            name="descriptionMarkdown"
            control={control}
            render={({ field }) => (
              <RichTextEditor
                label="Detailed Expedition Overview (Markdown)"
                value={field.value ?? ""}
                onChange={field.onChange}
              />
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
}
