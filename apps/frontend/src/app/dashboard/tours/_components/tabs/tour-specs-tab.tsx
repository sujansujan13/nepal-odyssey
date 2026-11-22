"use client";

import React from "react";
import { useFormContext, Controller } from "react-hook-form";
import {
  RichTextEditor,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui";
import { CheckSquare, Sparkles, CheckCircle, XCircle, Backpack } from "lucide-react";
import type { TourFormData } from "../tour-form.types";

export function TourSpecsTab() {
  const { control } = useFormContext<TourFormData>();

  return (
    <div className="space-y-6">
      {/* 1. Key Highlights */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-amber-500">
            <Sparkles className="h-4 w-4" />
            <CardTitle>Key Tour Highlights (Rich Text & Media)</CardTitle>
          </div>
          <CardDescription>
            Notable landmarks, cultural encounters, summit panoramic viewpoints, or featured gear imagery.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Controller
            name="highlights"
            control={control}
            render={({ field }) => (
              <RichTextEditor
                label="Highlights Markdown / Rich Text"
                placeholder="- **Personal Sherpa** guidance throughout..."
                value={field.value}
                onChange={field.onChange}
                minHeight="180px"
              />
            )}
          />
        </CardContent>
      </Card>

      {/* 2. Inclusions & Exclusions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-emerald-500">
              <CheckCircle className="h-4 w-4" />
              <CardTitle>What is Included</CardTitle>
            </div>
            <CardDescription>
              Lodges, national park permits, scheduled domestic flights, meals, and certified WFR guide staff.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Controller
              name="included"
              control={control}
              render={({ field }) => (
                <RichTextEditor
                  label="Inclusions Breakdown"
                  placeholder="- All teahouse lodges & high mountain camps..."
                  value={field.value}
                  onChange={field.onChange}
                  minHeight="200px"
                />
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-rose-500">
              <XCircle className="h-4 w-4" />
              <CardTitle>What is Excluded</CardTitle>
            </div>
            <CardDescription>
              International airfares, emergency evacuation medical insurance, personal equipment, and guide tips.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Controller
              name="excluded"
              control={control}
              render={({ field }) => (
                <RichTextEditor
                  label="Exclusions Breakdown"
                  placeholder="- International flights to/from Kathmandu..."
                  value={field.value}
                  onChange={field.onChange}
                  minHeight="200px"
                />
              )}
            />
          </CardContent>
        </Card>
      </div>

      {/* 3. Mandatory Packing List */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-sky-500">
            <Backpack className="h-4 w-4" />
            <CardTitle>Mandatory Packing List & Gear Specifications</CardTitle>
          </div>
          <CardDescription>
            Specify thermal base layers, footwear specifications, down jacket ratings, and glacier eyewear.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Controller
            name="packingList"
            control={control}
            render={({ field }) => (
              <RichTextEditor
                label="Packing List Specifications (Markdown / Media)"
                placeholder="- **Thermal Base Layers**: 100% Merino wool..."
                value={field.value}
                onChange={field.onChange}
                minHeight="200px"
              />
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
}
