"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  TextField,
  TextArea,
  SelectField,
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
import { ArrowLeft, Save, MapPin, Shield, AlertCircle } from "lucide-react";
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

  const [name, setName] = useState(initialData?.name || "");
  const [url, setUrl] = useState(initialData?.url || (initialData?.slug ? `/destinations/${initialData.slug}` : ""));
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [countryId, setCountryId] = useState(
    (typeof initialData?.countryId === "object"
      ? (initialData.countryId as any)._id
      : initialData?.countryId) || "",
  );
  const [heroImage, setHeroImage] = useState(
    initialData?.heroImage ||
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200",
  );
  const [description, setDescription] = useState(
    initialData?.description ||
      "Dramatic alpine peaks, Sherpa highland culture, and sacred Himalayan valleys.",
  );
  const [climateInfo, setClimateInfo] = useState(
    initialData?.climateInfo || "Sub-tropical valleys to alpine tundra with freezing night temperatures above 4,000m.",
  );
  const [permitsRequired, setPermitsRequired] = useState<string[]>(
    initialData?.permitsRequired || ["National Park Permit", "Local Municipality Entry"],
  );
  const [bestSeasons, setBestSeasons] = useState<string[]>(
    initialData?.bestSeasons || ["Spring", "Autumn"],
  );
  const [highlights, setHighlights] = useState<string[]>(
    initialData?.highlights || ["Panoramic views of Mount Everest", "Tengboche Monastery"],
  );
  const [order, setOrder] = useState<number>(initialData?.order || 1);
  const [isFeatured, setIsFeatured] = useState<boolean>(initialData?.isFeatured ?? true);

  const [formError, setFormError] = useState<string | null>(null);

  // Auto-sync slug when url or name updates
  const handleUrlChange = (value: string) => {
    setUrl(value);
    const cleanPath = value.trim().split("?")[0].split("#")[0].replace(/\/+$/, "");
    const segments = cleanPath.split("/").filter(Boolean);
    const last = segments[segments.length - 1] || cleanPath;
    setSlug(last.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""));
  };

  const handleNameChange = (value: string) => {
    setName(value);
    if (!url.trim()) {
      setSlug(value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const targetCountryId = countryId || countries[0]?.id;

    if (!name.trim()) {
      setFormError("Destination name is required.");
      return;
    }

    if (!targetCountryId) {
      setFormError("Please select a valid Country.");
      return;
    }

    const payload = {
      name: name.trim(),
      url: url.trim() || undefined,
      slug: slug.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      countryId: targetCountryId,
      heroImage,
      description: description.trim(),
      climateInfo: climateInfo.trim(),
      permitsRequired,
      bestSeasons,
      highlights,
      order: Number(order),
      isFeatured,
    };

    const promise =
      isEdit && initialData?.id
        ? updateDestMutation.mutateAsync({ id: initialData.id, data: payload })
        : createDestMutation.mutateAsync(payload);

    toast.promise(promise, {
      loading: isEdit ? "Updating destination..." : "Saving destination...",
      success: () => {
        router.push("/dashboard/destinations");
        return `Destination "${name}" has been successfully saved!`;
      },
      error: (err: any) => {
        const msg = err?.message || "Failed to save destination.";
        setFormError(msg);
        return msg;
      },
    });
  };

  const isPending = createDestMutation.isPending || updateDestMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl mx-auto pb-16">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 sticky top-16 z-20 bg-zinc-50/90 dark:bg-zinc-950/90 backdrop-blur-md py-4 border-b border-zinc-200 dark:border-zinc-800 -mx-4 px-4 sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/destinations"
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400 transition-colors"
            title="Back to Destinations"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <span className="text-[10px] font-mono uppercase text-amber-500 font-bold">
              {isEdit ? "Update Geographic Region" : "Add New Destination"}
            </span>
            <h1 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white leading-tight">
              {name || (isEdit ? "Edit Destination" : "New Destination")}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/destinations"
            className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 transition-colors shadow-sm disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{isPending ? "Saving..." : isEdit ? "Update Destination" : "Save Destination"}</span>
          </button>
        </div>
      </div>

      {formError && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* 1. Core Region Info */}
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
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
            />

            <TextField
              label="Public URL Path"
              placeholder="everest-khumbu-valley"
              helperText="Enter path or leave blank to auto-generate from name"
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
            />

            <SlugField value={slug} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SelectField
              label="Country"
              required
              value={countryId}
              onChange={(e) => setCountryId(e.target.value)}
              options={countries.map((c) => ({ value: c.id, label: c.name }))}
            />

            <TextField
              label="Display Order"
              type="number"
              min={1}
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
            />

            <div className="pt-6">
              <ToggleSwitch
                label="Featured Region"
                description="Show on navigation highlights"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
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
          <MediaUpload
            label="Hero Cover Image"
            required
            configuration="hero"
            value={heroImage}
            onChange={(val) => setHeroImage(typeof val === "string" ? val : val[0] || "")}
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
            maxLength={400}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <TextArea
            label="Climate & Weather Patterns"
            rows={2}
            value={climateInfo}
            onChange={(e) => setClimateInfo(e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <ListInput
              label="Permits Required"
              description="Legal access requirements"
              placeholder="e.g. Sagarmatha National Park Permit"
              value={permitsRequired}
              onChange={setPermitsRequired}
            />

            <ListInput
              label="Best Seasons"
              description="Primary trekking months"
              placeholder="e.g. Spring, Autumn"
              value={bestSeasons}
              onChange={setBestSeasons}
            />

            <ListInput
              label="Key Regional Highlights"
              description="Iconic peaks or passes"
              placeholder="e.g. Ama Dablam, Gokyo Lakes"
              value={highlights}
              onChange={setHighlights}
            />
          </div>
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
