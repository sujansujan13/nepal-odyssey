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
          <Controller
            name="coverImage"
            control={control}
            rules={{ required: "Cover image is required" }}
            render={({ field }) => (
              <MediaUpload
                label="Hero Cover Photograph"
                required
                configuration="hero"
                value={field.value}
                onChange={(val) => field.onChange(typeof val === "string" ? val : val[0] || "")}
                error={errors.coverImage?.message}
              />
            )}
          />

          <Controller
            name="galleryImages"
            control={control}
            render={({ field }) => (
              <ListInput
                label="Gallery Image URLs"
                description="Add photography URLs for the public interactive mosaic and carousel"
                placeholder="https://images.unsplash.com/photo-..."
                value={field.value}
                onChange={field.onChange}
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
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
}
