"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import {
  useTours,
  useCountries,
  useDestinations,
  useCreateTour,
  useUpdateTour,
  useDeleteTour,
} from "@/hooks/queries/use-travel";
import {
  TextField,
  TextArea,
  SelectField,
  ToggleSwitch,
  MediaUpload,
  RichTextEditor,
} from "@/components/ui";
import {
  Plus,
  Search,
  Compass,
  CheckCircle2,
  XCircle,
  Clock,
  Trash2,
  Edit3,
  X,
  ExternalLink,
} from "lucide-react";
import type { ITour } from "@starter/types";

function ToursDashboardContent() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTour, setEditingTour] = useState<ITour | null>(null);

  // Form Fields
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [countryId, setCountryId] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [activityType, setActivityType] = useState("trekking");
  const [difficulty, setDifficulty] = useState("challenging");
  const [durationDays, setDurationDays] = useState<number>(14);
  const [maxAltitudeMeters, setMaxAltitudeMeters] = useState<number>(5364);
  const [basePriceUsd, setBasePriceUsd] = useState<number>(2500);
  const [coverImage, setCoverImage] = useState("");
  const [overview, setOverview] = useState("");
  const [description, setDescription] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  const { data: toursData, isLoading } = useTours({ limit: 100 });
  const { data: countries = [] } = useCountries();
  const { data: destinations = [] } = useDestinations();

  const createTourMutation = useCreateTour();
  const updateTourMutation = useUpdateTour();
  const deleteTourMutation = useDeleteTour();

  const tours = toursData?.tours || [];

  const filteredTours = tours.filter((t) =>
    t.title.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleOpenCreate = () => {
    setEditingTour(null);
    setTitle("");
    setSlug("");
    setCountryId(countries[0]?.id || "");
    setDestinationId(destinations[0]?.id || "");
    setActivityType("trekking");
    setDifficulty("challenging");
    setDurationDays(14);
    setMaxAltitudeMeters(5364);
    setBasePriceUsd(2500);
    setCoverImage("https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200");
    setOverview("A classic high-altitude Himalayan journey through Sherpa valleys.");
    setDescription("Full detailed expedition dossier with day-by-day pacing.");
    setIsPublished(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tour: ITour) => {
    setEditingTour(tour);
    setTitle(tour.title);
    setSlug(tour.slug);
    setCountryId(typeof tour.countryId === "object" ? (tour.countryId as any)._id : tour.countryId);
    setDestinationId(
      typeof tour.destinationId === "object"
        ? (tour.destinationId as any)._id
        : tour.destinationId,
    );
    setActivityType(tour.activityType);
    setDifficulty(tour.difficulty);
    setDurationDays(tour.durationDays);
    setMaxAltitudeMeters(tour.maxAltitudeMeters);
    setBasePriceUsd(tour.basePriceUsd);
    setCoverImage(tour.coverImage);
    setOverview(tour.overview || "");
    setDescription(tour.overview || "");
    setIsPublished(tour.isPublished);
    setIsModalOpen(true);
  };

  const handleSaveTour = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      title,
      slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      countryId: countryId || countries[0]?.id,
      destinationId: destinationId || destinations[0]?.id,
      activityType: activityType as any,
      difficulty: difficulty as any,
      durationDays: Number(durationDays),
      maxAltitudeMeters: Number(maxAltitudeMeters),
      basePriceUsd: Number(basePriceUsd),
      coverImage,
      overview: description || overview,
      isPublished,
      isFeatured: false,
      groupSizeMin: 1,
      groupSizeMax: 12,
      galleryImages: [],
      startingPoint: "Kathmandu",
      endingPoint: "Kathmandu",
      bestSeasons: ["Spring", "Autumn"],
      highlights: [
        "Personal Sherpa guidance",
        "Comprehensive altitude acclimatization pacing",
        "Panoramic Himalayan vistas",
      ],
      included: ["All teahouse lodges", "National park permits", "Internal flights"],
      excluded: ["International airfare", "Travel insurance", "Personal gear"],
      itinerary: [
        {
          dayNumber: 1,
          title: "Arrival in Kathmandu (1,400m)",
          description: "Arrival at Tribhuvan International Airport and transfer to hotel.",
          elevationMeters: 1400,
        },
      ],
    };

    try {
      if (editingTour) {
        await updateTourMutation.mutateAsync({ id: editingTour.id, data: payload });
      } else {
        await createTourMutation.mutateAsync(payload);
      }
      setIsModalOpen(false);
    } catch {
      // Handled by mutation error
    }
  };

  const handleDelete = async (id: string, tourTitle: string) => {
    if (confirm(`Are you sure you want to delete "${tourTitle}"?`)) {
      await deleteTourMutation.mutateAsync(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-serif">
            Tours
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Manage itineraries, pricing, elevation profiles, and catalog publication.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-xs hover:bg-amber-400 transition-colors shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Add Tour</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="max-w-md">
        <TextField
          placeholder="Filter tours by title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
          clearable={Boolean(searchTerm)}
          onClear={() => setSearchTerm("")}
        />
      </div>

      {/* Tours Table */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-950/80 border-b border-zinc-200 dark:border-zinc-800 font-mono text-zinc-500 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Tour</th>
                <th className="py-3.5 px-4">Grade & Style</th>
                <th className="py-3.5 px-4">Duration & Alt</th>
                <th className="py-3.5 px-4">Price</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-medium">
              {filteredTours.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500 font-mono">
                    No tours found.
                  </td>
                </tr>
              ) : (
                filteredTours.map((t) => (
                  <tr key={t.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/40 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={t.coverImage}
                          alt={t.title}
                          className="h-10 w-14 rounded-lg object-cover shrink-0"
                        />
                        <div>
                          <div className="font-bold text-zinc-900 dark:text-white line-clamp-1">
                            {t.title}
                          </div>
                          <div className="font-mono text-[10px] text-zinc-400">/{t.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 capitalize">
                      <span className="text-zinc-700 dark:text-zinc-300 block">{t.difficulty}</span>
                      <span className="text-[10px] font-mono text-zinc-500">
                        {t.activityType.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-mono">
                      <div className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                        <Clock className="h-3 w-3 text-amber-500" />
                        <span>{t.durationDays} Days</span>
                      </div>
                      <div className="text-[10px] text-zinc-500">
                        Max {t.maxAltitudeMeters.toLocaleString()}m
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-zinc-900 dark:text-white">
                      ${t.basePriceUsd?.toLocaleString()} USD
                    </td>
                    <td className="py-4 px-4">
                      {t.isPublished ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          <CheckCircle2 className="h-3 w-3" /> Published
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                          <XCircle className="h-3 w-3" /> Draft
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/tours/${t.slug}`}
                          target="_blank"
                          title="View on site"
                          className="p-1.5 text-zinc-400 hover:text-amber-500 transition-colors"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(t)}
                          title="Edit"
                          className="p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(t.id, t.title)}
                          title="Delete"
                          className="p-1.5 text-zinc-400 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-6">
              <span className="text-xs font-mono uppercase text-amber-500 font-bold">
                {editingTour ? "Update Tour" : "New Tour"}
              </span>
              <h2 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white mt-1">
                {editingTour ? editingTour.title : "Create Tour"}
              </h2>
            </div>

            <form onSubmit={handleSaveTour} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField
                  label="Tour Title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />

                <TextField
                  label="Slug"
                  prefix="/"
                  placeholder="auto-generated"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <SelectField
                  label="Activity Style"
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value)}
                  options={[
                    { value: "trekking", label: "Trekking" },
                    { value: "peak_climbing", label: "Peak Climbing" },
                    { value: "cultural_tour", label: "Cultural Tour" },
                    { value: "helicopter_tour", label: "Helicopter Tour" },
                    { value: "wildlife_safari", label: "Wildlife Safari" },
                  ]}
                />

                <SelectField
                  label="Difficulty Grade"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  options={[
                    { value: "easy", label: "Easy" },
                    { value: "moderate", label: "Moderate" },
                    { value: "challenging", label: "Challenging" },
                    { value: "strenuous", label: "Strenuous" },
                    { value: "extreme", label: "Extreme" },
                  ]}
                />

                <TextField
                  label="Duration"
                  type="number"
                  min={1}
                  max={60}
                  suffix="days"
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <TextField
                  label="Max Altitude"
                  type="number"
                  suffix="m"
                  value={maxAltitudeMeters}
                  onChange={(e) => setMaxAltitudeMeters(Number(e.target.value))}
                />

                <TextField
                  label="Base Price"
                  type="number"
                  prefix="$"
                  suffix="USD"
                  value={basePriceUsd}
                  onChange={(e) => setBasePriceUsd(Number(e.target.value))}
                />

                <div className="pt-6">
                  <ToggleSwitch
                    label="Published"
                    description="Visible on public website"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                  />
                </div>
              </div>

              {/* Media Upload Component (Hero configuration) */}
              <MediaUpload
                label="Cover Image"
                required
                configuration="hero"
                value={coverImage}
                onChange={(val) => setCoverImage(typeof val === "string" ? val : val[0] || "")}
              />

              <TextArea
                label="Brief Overview"
                rows={2}
                showCount
                maxLength={300}
                value={overview}
                onChange={(e) => setOverview(e.target.value)}
              />

              {/* Rich-Text Editor */}
              <RichTextEditor
                label="Detailed Itinerary & Overview (Rich-Text Markdown)"
                value={description}
                onChange={setDescription}
              />

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createTourMutation.isPending || updateTourMutation.isPending}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-xs hover:bg-amber-400 disabled:opacity-50"
                >
                  {createTourMutation.isPending || updateTourMutation.isPending
                    ? "Saving..."
                    : "Save Tour"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ToursDashboardPage() {
  return (
    <Suspense fallback={<div className="h-96 rounded-2xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />}>
      <ToursDashboardContent />
    </Suspense>
  );
}
