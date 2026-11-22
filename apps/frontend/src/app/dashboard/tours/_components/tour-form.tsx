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
  RichTextEditor,
  ListInput,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui";
import {
  useCountries,
  useDestinations,
  useCreateTour,
  useUpdateTour,
} from "@/hooks/queries/use-travel";
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Calendar,
  Compass,
  DollarSign,
  Mountain,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type { ITour, IItineraryDay } from "@starter/types";

interface TourFormProps {
  initialData?: ITour | null;
  isEdit?: boolean;
}

export function TourForm({ initialData, isEdit = false }: TourFormProps) {
  const router = useRouter();
  const { data: countries = [] } = useCountries();
  const { data: destinations = [] } = useDestinations();

  const createTourMutation = useCreateTour();
  const updateTourMutation = useUpdateTour();

  // Basic Details
  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [countryId, setCountryId] = useState(
    (typeof initialData?.countryId === "object"
      ? (initialData.countryId as any)._id
      : initialData?.countryId) || "",
  );
  const [destinationId, setDestinationId] = useState(
    (typeof initialData?.destinationId === "object"
      ? (initialData.destinationId as any)._id
      : initialData?.destinationId) || "",
  );
  const [activityType, setActivityType] = useState(initialData?.activityType || "trekking");
  const [difficulty, setDifficulty] = useState(initialData?.difficulty || "challenging");

  // Metrics & Logistics
  const [durationDays, setDurationDays] = useState(initialData?.durationDays || 14);
  const [maxAltitudeMeters, setMaxAltitudeMeters] = useState(initialData?.maxAltitudeMeters || 5364);
  const [basePriceUsd, setBasePriceUsd] = useState(initialData?.basePriceUsd || 2500);
  const [groupSizeMin, setGroupSizeMin] = useState(initialData?.groupSizeMin || 1);
  const [groupSizeMax, setGroupSizeMax] = useState(initialData?.groupSizeMax || 12);
  const [startingPoint, setStartingPoint] = useState(initialData?.startingPoint || "Kathmandu");
  const [endingPoint, setEndingPoint] = useState(initialData?.endingPoint || "Kathmandu");
  const [bestSeasons, setBestSeasons] = useState<string[]>(
    initialData?.bestSeasons || ["Spring", "Autumn"],
  );

  // Status flags
  const [isPublished, setIsPublished] = useState(initialData?.isPublished ?? true);
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured ?? false);

  // Editorial & Media
  const [coverImage, setCoverImage] = useState(
    initialData?.coverImage ||
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200",
  );
  const [galleryImages, setGalleryImages] = useState<string[]>(initialData?.galleryImages || []);
  const [overview, setOverview] = useState(
    initialData?.overview || "A classic high-altitude Himalayan journey through Sherpa valleys.",
  );
  const [descriptionMarkdown, setDescriptionMarkdown] = useState(
    initialData?.overview ||
      "## Expedition Highlights\n\n- Acclimatization pacing built by high-altitude specialists.\n- Cultural immersion in historic mountain monasteries.",
  );

  // Highlights & Lists
  const [highlights, setHighlights] = useState<string[]>(
    initialData?.highlights || [
      "Personal Sherpa guidance throughout",
      "Comprehensive altitude acclimatization pacing",
      "Panoramic Himalayan vistas of 8,000m giants",
    ],
  );
  const [included, setIncluded] = useState<string[]>(
    initialData?.included || [
      "All teahouse lodges & high camps",
      "National park and conservation area permits",
      "Domestic scheduled mountain flights",
      "Certified WFR expedition medic & local guides",
    ],
  );
  const [excluded, setExcluded] = useState<string[]>(
    initialData?.excluded || [
      "International flights to/from Kathmandu",
      "High-altitude travel & medical evacuation insurance",
      "Personal trekking gear & sleeping bag",
      "Personal tips for guides and porters",
    ],
  );
  const [packingList, setPackingList] = useState<string[]>(
    initialData?.packingList || [
      "Thermal base layers (merino wool)",
      "Down jacket (-20°C rating)",
      "Waterproof Gore-Tex outer shell",
      "Four-season trekking boots & microspikes",
    ],
  );

  // Itinerary Builder
  const [itinerary, setItinerary] = useState<IItineraryDay[]>(
    initialData?.itinerary?.length
      ? initialData.itinerary
      : [
          {
            dayNumber: 1,
            title: "Arrival in Kathmandu (1,400m)",
            description: "Arrive at Tribhuvan International Airport, transfer to hotel, and conduct expedition gear check.",
            elevationMeters: 1400,
            distanceKm: 0,
            walkingHours: 0,
            accommodation: "hotel_lodge",
          },
          {
            dayNumber: 2,
            title: "Flight to Lukla (2,840m) & Trek to Phakding (2,610m)",
            description: "Thrilling mountain flight into Tenzing-Hillary Airport and descent along the Dudh Koshi river.",
            elevationMeters: 2610,
            distanceKm: 8,
            walkingHours: 4,
            accommodation: "teahouse",
          },
        ],
  );

  const [formError, setFormError] = useState<string | null>(null);

  // Handlers for Itinerary Days
  const handleAddDay = () => {
    const nextDayNumber = itinerary.length + 1;
    setItinerary([
      ...itinerary,
      {
        dayNumber: nextDayNumber,
        title: `Day ${nextDayNumber}: Route segment`,
        description: "Trek through picturesque valleys and acclimatize.",
        elevationMeters: 3000,
        distanceKm: 10,
        walkingHours: 5,
        accommodation: "teahouse",
      },
    ]);
  };

  const handleUpdateDay = (index: number, updates: Partial<IItineraryDay>) => {
    setItinerary(
      itinerary.map((d, i) => (i === index ? { ...d, ...updates } : d)),
    );
  };

  const handleRemoveDay = (index: number) => {
    const filtered = itinerary.filter((_, i) => i !== index);
    const renumbered = filtered.map((d, i) => ({ ...d, dayNumber: i + 1 }));
    setItinerary(renumbered);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const targetCountryId = countryId || countries[0]?.id;
    const targetDestId = destinationId || destinations[0]?.id;

    if (!title.trim()) {
      setFormError("Tour title is required.");
      return;
    }

    if (!targetCountryId || !targetDestId) {
      setFormError("Please select both a Country and a Destination.");
      return;
    }

    const payload = {
      title: title.trim(),
      slug: slug.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      countryId: targetCountryId,
      destinationId: targetDestId,
      activityType: activityType as any,
      difficulty: difficulty as any,
      durationDays: Number(durationDays),
      maxAltitudeMeters: Number(maxAltitudeMeters),
      basePriceUsd: Number(basePriceUsd),
      groupSizeMin: Number(groupSizeMin),
      groupSizeMax: Number(groupSizeMax),
      startingPoint,
      endingPoint,
      bestSeasons,
      coverImage,
      galleryImages,
      overview: overview || descriptionMarkdown,
      highlights,
      included,
      excluded,
      packingList,
      itinerary,
      isFeatured,
      isPublished,
    };

    try {
      if (isEdit && initialData?.id) {
        await updateTourMutation.mutateAsync({ id: initialData.id, data: payload });
      } else {
        await createTourMutation.mutateAsync(payload);
      }
      router.push("/dashboard/tours");
    } catch (err: any) {
      setFormError(err?.message || "Failed to save tour. Please check the inputs.");
    }
  };

  const isPending = createTourMutation.isPending || updateTourMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-5xl mx-auto pb-16">
      {/* Top Breadcrumb & Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 sticky top-16 z-20 bg-zinc-50/90 dark:bg-zinc-950/90 backdrop-blur-md py-4 border-b border-zinc-200 dark:border-zinc-800 -mx-4 px-4 sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/tours"
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400 transition-colors"
            title="Back to Tours"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <span className="text-[10px] font-mono uppercase text-amber-500 font-bold">
              {isEdit ? "Update Expedition" : "Add New Expedition"}
            </span>
            <h1 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white leading-tight">
              {title || (isEdit ? "Edit Tour" : "New Tour")}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/tours"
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
            <span>{isPending ? "Saving..." : isEdit ? "Update Tour" : "Publish Tour"}</span>
          </button>
        </div>
      </div>

      {formError && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* 1. Core Overview Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-amber-500">
            <Compass className="h-4 w-4" />
            <CardTitle>Core Overview & Routing</CardTitle>
          </div>
          <CardDescription>
            Essential title, slug URL, geographic classification, and activity style.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              label="Tour Title"
              required
              placeholder="e.g. Everest Base Camp & Gokyo Lakes"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <TextField
              label="URL Slug"
              prefix="/"
              placeholder="auto-generated-from-title"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <SelectField
              label="Country"
              required
              value={countryId}
              onChange={(e) => setCountryId(e.target.value)}
              options={countries.map((c) => ({ value: c.id, label: c.name }))}
            />

            <SelectField
              label="Destination Region"
              required
              value={destinationId}
              onChange={(e) => setDestinationId(e.target.value)}
              options={destinations.map((d) => ({ value: d.id, label: d.name }))}
            />

            <SelectField
              label="Activity Type"
              value={activityType}
              onChange={(e) => setActivityType(e.target.value as any)}
              options={[
                { value: "trekking", label: "Trekking" },
                { value: "peak_climbing", label: "Peak Climbing" },
                { value: "expedition", label: "Full Expedition" },
                { value: "cultural_tour", label: "Cultural Tour" },
                { value: "wildlife_safari", label: "Wildlife Safari" },
                { value: "helicopter_tour", label: "Helicopter Tour" },
              ]}
            />

            <SelectField
              label="Difficulty Grade"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as any)}
              options={[
                { value: "easy", label: "Easy (Grade I)" },
                { value: "moderate", label: "Moderate (Grade II)" },
                { value: "challenging", label: "Challenging (Grade III)" },
                { value: "strenuous", label: "Strenuous (Grade IV)" },
                { value: "extreme", label: "Extreme (Grade V)" },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      {/* 2. Metrics, Pricing & Logistics */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-emerald-500">
            <DollarSign className="h-4 w-4" />
            <CardTitle>Logistics, Metrics & Pricing</CardTitle>
          </div>
          <CardDescription>
            Duration, maximum elevation, base investment cost, and visibility flags.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <TextField
              label="Duration"
              type="number"
              min={1}
              max={90}
              suffix="days"
              value={durationDays}
              onChange={(e) => setDurationDays(Number(e.target.value))}
            />

            <TextField
              label="Max Altitude"
              type="number"
              min={0}
              max={8849}
              suffix="meters"
              value={maxAltitudeMeters}
              onChange={(e) => setMaxAltitudeMeters(Number(e.target.value))}
            />

            <TextField
              label="Base Price per Guest"
              type="number"
              prefix="$"
              suffix="USD"
              value={basePriceUsd}
              onChange={(e) => setBasePriceUsd(Number(e.target.value))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <TextField
              label="Min Group Size"
              type="number"
              min={1}
              value={groupSizeMin}
              onChange={(e) => setGroupSizeMin(Number(e.target.value))}
            />

            <TextField
              label="Max Group Size"
              type="number"
              min={1}
              value={groupSizeMax}
              onChange={(e) => setGroupSizeMax(Number(e.target.value))}
            />

            <TextField
              label="Starting Point"
              value={startingPoint}
              onChange={(e) => setStartingPoint(e.target.value)}
            />

            <TextField
              label="Ending Point"
              value={endingPoint}
              onChange={(e) => setEndingPoint(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <ListInput
              label="Optimal Trekking Seasons"
              description="Best seasonal meteorological windows"
              placeholder="e.g. Spring (March-May)"
              value={bestSeasons}
              onChange={setBestSeasons}
            />

            <div className="space-y-3 pt-2">
              <ToggleSwitch
                label="Published on Catalog"
                description="Immediately visible for public booking dossiers"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <ToggleSwitch
                label="Featured Flagship Tour"
                description="Prominently featured on homepage carousel"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. Media & Visual Assets */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-violet-500">
            <Mountain className="h-4 w-4" />
            <CardTitle>Media & Visual Dossier</CardTitle>
          </div>
          <CardDescription>
            Hero panoramic cover photograph and high-resolution gallery images.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <MediaUpload
            label="Hero Cover Image"
            required
            configuration="hero"
            value={coverImage}
            onChange={(val) => setCoverImage(typeof val === "string" ? val : val[0] || "")}
          />

          <ListInput
            label="Gallery Image URLs"
            description="Add additional high-resolution photography URLs for the interactive photo mosaic"
            placeholder="https://images.unsplash.com/photo-..."
            value={galleryImages}
            onChange={setGalleryImages}
          />
        </CardContent>
      </Card>

      {/* 4. Editorial Narrative */}
      <Card>
        <CardHeader>
          <CardTitle>Editorial Overview & Description</CardTitle>
          <CardDescription>
            Craft the narrative synopsis and deep-dive technical terrain details.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <TextArea
            label="Brief Teaser Synopsis"
            rows={3}
            showCount
            maxLength={400}
            required
            value={overview}
            onChange={(e) => setOverview(e.target.value)}
          />

          <RichTextEditor
            label="Detailed Expedition Itinerary Overview (Markdown)"
            value={descriptionMarkdown}
            onChange={setDescriptionMarkdown}
          />
        </CardContent>
      </Card>

      {/* 5. Inclusions, Exclusions, Highlights & Gear */}
      <Card>
        <CardHeader>
          <CardTitle>Dossier Specifications & Logistics</CardTitle>
          <CardDescription>
            Specify exactly what travelers receive, safety gear requirements, and tour highlights.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ListInput
            label="Key Tour Highlights"
            description="Bullet points presented in the tour header"
            placeholder="e.g. Sunrise view from Kala Patthar (5,550m)"
            value={highlights}
            onChange={setHighlights}
          />

          <ListInput
            label="What is Included"
            description="Lodge accommodations, meals, permits, local guides"
            placeholder="e.g. All Sagarmatha National Park entry fees"
            value={included}
            onChange={setIncluded}
          />

          <ListInput
            label="What is Excluded"
            description="Items the guest must self-procure or pay out of pocket"
            placeholder="e.g. Travel insurance with helicopter rescue coverage"
            value={excluded}
            onChange={setExcluded}
          />

          <ListInput
            label="Mandatory Packing List Items"
            description="Equipment, footwear, and thermal clothing specifications"
            placeholder="e.g. Category 4 glacier UV sunglasses"
            value={packingList}
            onChange={setPackingList}
          />
        </CardContent>
      </Card>

      {/* 6. Day-by-Day Itinerary Builder */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <div className="flex items-center gap-2 text-amber-500">
              <Calendar className="h-4 w-4" />
              <CardTitle>Day-by-Day Itinerary Builder</CardTitle>
            </div>
            <CardDescription>
              Detailed pacing, elevation profiles, distance, and lodging for each day.
            </CardDescription>
          </div>

          <button
            type="button"
            onClick={handleAddDay}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-mono text-xs font-bold transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Day</span>
          </button>
        </CardHeader>

        <CardContent className="space-y-4 pt-2">
          {itinerary.map((day, index) => (
            <div
              key={day.dayNumber || index}
              className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 font-mono font-bold text-xs">
                  Day {day.dayNumber}
                </span>

                {itinerary.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveDay(index)}
                    aria-label={`Remove Day ${day.dayNumber}`}
                    className="p-1 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField
                  label="Day Title"
                  placeholder="e.g. Namche Bazaar Acclimatization Hike"
                  value={day.title}
                  onChange={(e) => handleUpdateDay(index, { title: e.target.value })}
                />

                <div className="grid grid-cols-3 gap-2">
                  <TextField
                    label="Elevation"
                    type="number"
                    suffix="m"
                    value={day.elevationMeters || 0}
                    onChange={(e) =>
                      handleUpdateDay(index, { elevationMeters: Number(e.target.value) })
                    }
                  />
                  <TextField
                    label="Distance"
                    type="number"
                    suffix="km"
                    value={day.distanceKm || 0}
                    onChange={(e) =>
                      handleUpdateDay(index, { distanceKm: Number(e.target.value) })
                    }
                  />
                  <TextField
                    label="Walking"
                    type="number"
                    suffix="hrs"
                    value={day.walkingHours || 0}
                    onChange={(e) =>
                      handleUpdateDay(index, { walkingHours: Number(e.target.value) })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <TextArea
                    label="Day Description"
                    rows={2}
                    value={day.description}
                    onChange={(e) => handleUpdateDay(index, { description: e.target.value })}
                  />
                </div>

                <SelectField
                  label="Accommodation"
                  value={typeof day.accommodation === "string" ? day.accommodation : "teahouse"}
                  onChange={(e) => handleUpdateDay(index, { accommodation: e.target.value })}
                  options={[
                    { value: "teahouse", label: "Mountain Teahouse" },
                    { value: "camping", label: "Wilderness Camping" },
                    { value: "hotel_lodge", label: "Hotel / Standard Lodge" },
                    { value: "luxury_resort", label: "Luxury Heritage Resort" },
                  ]}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Bottom Sticky Action Bar */}
      <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <Link
          href="/dashboard/tours"
          className="text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
        >
          &larr; Return to Tour Catalog
        </Link>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 transition-colors shadow-sm disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          <span>{isPending ? "Saving..." : isEdit ? "Update Tour" : "Save & Publish Tour"}</span>
        </button>
      </div>
    </form>
  );
}
