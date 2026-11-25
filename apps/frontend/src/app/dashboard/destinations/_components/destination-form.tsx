"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  destinationFormSchema,
  type DestinationFormData,
} from "@starter/validations";
import {
  TextField,
  TextArea,
  RichTextEditor,
  CustomSelect,
  ToggleSwitch,
  MediaUpload,
  ListInput,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  SlugField,
  toast,
} from "@/components/ui";
import {
  useCountries,
  useCreateDestination,
  useUpdateDestination,
} from "@/hooks/queries/use-travel";
import { ArrowLeft, Save, MapPin, AlertCircle } from "lucide-react";
import type { IDestination } from "@starter/types";

interface DestinationFormProps {
  initialData?: IDestination | null;
  isEdit?: boolean;
}

export function DestinationForm({ initialData, isEdit = false }: DestinationFormProps) {
  const router = useRouter();
  const { data: countries = [] } = useCountries();
  const createDestMutation = useCreateDestination();
  const updateDestMutation = useUpdateDestination();

  const [formError, setFormError] = useState<string | null>(null);

  // Extract initial country ID safely (avoiding "[object Object]")
  const extractedCountryId =
    (initialData as any)?.country?.id ||
    (initialData as any)?.country?._id ||
    (typeof initialData?.countryId === "object"
      ? (initialData.countryId as any)?._id || (initialData.countryId as any)?.id
      : initialData?.countryId);
  const initialCountryId =
    extractedCountryId && !extractedCountryId.includes("[object")
      ? extractedCountryId
      : "";

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<DestinationFormData>({
    resolver: zodResolver(destinationFormSchema),
    defaultValues: {
      name: initialData?.name || "",
      url: initialData?.url || (initialData?.slug ? `/destinations/${initialData.slug}` : ""),
      slug: initialData?.slug || "",
      countryId: initialCountryId || "",
      heroImage:
        initialData?.heroImage ||
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200",
      description:
        initialData?.description ||
        "Dramatic alpine peaks, Sherpa highland culture, and sacred Himalayan valleys.",
      content: initialData?.content || "",
      climateInfo:
        initialData?.climateInfo ||
        "Sub-tropical valleys to alpine tundra with freezing night temperatures above 4,000m.",
      permitsRequired: initialData?.permitsRequired || ["National Park Permit", "Local Municipality Entry"],
      bestSeasons: initialData?.bestSeasons || ["Spring", "Autumn"],
      highlights: initialData?.highlights || ["Panoramic views of Mount Everest", "Tengboche Monastery"],
      order: initialData?.order ?? 1,
      isFeatured: initialData?.isFeatured ?? true,
    },
  });

  const watchedUrl = watch("url");
  const watchedSlug = watch("slug");

  // Keep slug and URL in sync when name changes (if url is empty or matches auto-pattern)
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setValue("name", newName, { shouldValidate: true });

    const currentUrl = watchedUrl;
    const currentSlug = watchedSlug;
    const autoSlug = newName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (!currentUrl || currentUrl === `/destinations/${currentSlug}`) {
      const nextUrl = autoSlug ? `/destinations/${autoSlug}` : "";
      setValue("url", nextUrl, { shouldValidate: Boolean(nextUrl) });
      setValue("slug", autoSlug, { shouldValidate: Boolean(autoSlug) });
    }
  };

  // Derive slug when URL is manually edited
  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    setValue("url", rawVal, { shouldValidate: true });

    const cleanPath = rawVal.trim().split("?")[0].split("#")[0].replace(/\/+$/, "");
    const segments = cleanPath.split("/").filter(Boolean);
    const last = segments[segments.length - 1] || cleanPath;
    const derivedSlug = last
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setValue("slug", derivedSlug, { shouldValidate: Boolean(derivedSlug) });
  };

  const isPending = createDestMutation.isPending || updateDestMutation.isPending || isSubmitting;

  const onSubmit = async (values: DestinationFormData) => {
    setFormError(null);

    const payload = {
      ...values,
      order: Number(values.order),
    };

    const promise =
      isEdit && initialData?.id
        ? updateDestMutation.mutateAsync({ id: initialData.id, data: payload })
        : createDestMutation.mutateAsync(payload);

    try {
      await toast.promise(promise, {
        loading: isEdit ? "Updating regional destination..." : "Registering regional destination...",
        success: isEdit ? "Regional destination updated!" : "Regional destination created!",
        error: (err: any) => err?.response?.data?.message || err?.message || "Failed to save destination",
      });
      router.push("/dashboard/destinations");
    } catch (err: any) {
      setFormError(err?.response?.data?.message || err?.message || "An unexpected error occurred.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl mx-auto space-y-6 pb-20">
      {/* Top Navigation Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/destinations"
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white font-serif">
              {isEdit ? `Edit "${initialData?.name || "Destination"}"` : "Create Regional Destination"}
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {isEdit
                ? "Update geographical boundaries, seasonal accessibility, and regional dossiers."
                : "Register a new Himalayan region with photography, permits, and travel seasonality."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 transition-colors shadow-sm disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{isPending ? "Saving..." : isEdit ? "Update Destination" : "Save Destination"}</span>
          </button>
        </div>
      </div>

      {formError && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* 1. Regional Geography & Identity */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-amber-500">
            <MapPin className="h-4 w-4" />
            <CardTitle>Regional Geography</CardTitle>
          </div>
          <CardDescription>Name, country association, URL slug, and catalog ordering.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <TextField
              label="Destination Name"
              required
              placeholder="e.g. Everest & Khumbu Valley"
              {...register("name")}
              onChange={handleNameChange}
              error={errors.name?.message}
            />

            <TextField
              label="Public URL Path"
              required
              placeholder="/destinations/everest-khumbu-valley"
              noticeText="Enter canonical path or edit to customize destination routing"
              {...register("url")}
              onChange={handleUrlChange}
              error={errors.url?.message}
            />

            <SlugField
              value={watchedSlug || ""}
              error={errors.slug?.message}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Controller
              name="countryId"
              control={control}
              render={({ field }) => (
                <CustomSelect
                  label="Country"
                  required
                  value={field.value}
                  onChange={field.onChange}
                  options={countries.map((c) => ({ value: c.id, label: c.name }))}
                  placeholder="Select regional country..."
                  accentColor="amber"
                  error={errors.countryId?.message}
                />
              )}
            />

            <TextField
              label="Display Order"
              type="number"
              min={0}
              {...register("order", { valueAsNumber: true })}
              error={errors.order?.message}
            />

            <div className="pt-6">
              <Controller
                name="isFeatured"
                control={control}
                render={({ field }) => (
                  <ToggleSwitch
                    label="Featured Region"
                    description="Show on navigation highlights"
                    checked={field.value}
                    onChange={(e) => field.onChange(e.target.checked)}
                  />
                )}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Visual Photography */}
      <Card>
        <CardHeader>
          <CardTitle>Hero Landscape Photography</CardTitle>
          <CardDescription>High-resolution landscape photo for regional cards and public banners.</CardDescription>
        </CardHeader>
        <CardContent>
          <Controller
            name="heroImage"
            control={control}
            render={({ field }) => (
              <MediaUpload
                label="Hero Cover Photograph (16:9 Landscape Banner)"
                required
                configuration="hero"
                allowConfigurationSelect={false}
                value={field.value}
                onChange={(val) => field.onChange(typeof val === "string" ? val : val[0] || "")}
                error={errors.heroImage?.message}
                helperText="High-resolution landscape photography used on regional cards, itinerary headers, and public banners."
              />
            )}
          />
        </CardContent>
      </Card>

      {/* 3. Description & Logistics */}
      <Card>
        <CardHeader>
          <CardTitle>Narrative, Climate & Regulations</CardTitle>
          <CardDescription>Provide geographical context, weather realities, and permit requirements.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <TextArea
            label="Regional Overview & Character"
            rows={3}
            showCount
            maxLength={5000}
            required
            {...register("description")}
            error={errors.description?.message}
          />

          <TextArea
            label="Climate & Weather Patterns"
            rows={2}
            {...register("climateInfo")}
            error={errors.climateInfo?.message}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <Controller
              name="permitsRequired"
              control={control}
              render={({ field }) => (
                <ListInput
                  label="Permits Required"
                  description="Legal access requirements"
                  placeholder="e.g. Sagarmatha National Park Permit"
                  value={field.value || []}
                  onChange={field.onChange}
                />
              )}
            />

            <Controller
              name="bestSeasons"
              control={control}
              render={({ field }) => (
                <ListInput
                  label="Best Seasons"
                  required
                  description="Primary trekking months"
                  placeholder="e.g. Spring, Autumn"
                  value={field.value || []}
                  onChange={field.onChange}
                />
              )}
            />

            <Controller
              name="highlights"
              control={control}
              render={({ field }) => (
                <ListInput
                  label="Key Regional Highlights"
                  required
                  description="Iconic peaks or passes"
                  placeholder="e.g. Ama Dablam, Gokyo Lakes"
                  value={field.value || []}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
        </CardContent>
      </Card>

      {/* 4. Comprehensive Field Guide Dossier (Rich-Text Editor) */}
      <Card>
        <CardHeader>
          <CardTitle>Comprehensive Field Guide & Editorial Narrative</CardTitle>
          <CardDescription>
            Detailed regional guides, expedition notes, geographical history, and cultural advisories using headings, lists, notes, and media.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Controller
            name="content"
            control={control}
            render={({ field }) => (
              <RichTextEditor
                label="Regional Dossier Body (Rich Text)"
                placeholder="Draft comprehensive regional knowledge, cultural context, notes, and advisories..."
                value={field.value ?? ""}
                onChange={field.onChange}
              />
            )}
          />
        </CardContent>
      </Card>

      {/* Bottom Save Bar */}
      <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <Link
          href="/dashboard/destinations"
          className="text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
        >
          &larr; Return to Destinations
        </Link>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 transition-colors shadow-sm disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          <span>{isPending ? "Saving..." : isEdit ? "Update Destination" : "Save Destination"}</span>
        </button>
      </div>
    </form>
  );
}
