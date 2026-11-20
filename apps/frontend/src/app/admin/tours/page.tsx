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
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import {
  Plus,
  Search,
  Compass,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Clock,
  DollarSign,
  Trash2,
  Edit3,
  X,
  ExternalLink,
} from "lucide-react";
import type { ITour } from "@starter/types";

function ToursAdminContent() {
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
    <div className="space-y-8">
      {/* Page Title & CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-amber-500 font-bold mb-1">
            Expeditions Portfolio CMS
          </div>
          <h1 className="font-serif text-3xl font-bold text-zinc-900 dark:text-white">
            Tours & Expeditions
          </h1>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-xs hover:bg-amber-400 transition-colors shadow-md shadow-amber-500/20"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Expedition</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <input
          type="text"
          placeholder="Filter expeditions by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-mono placeholder:text-zinc-400 focus:ring-2 focus:ring-amber-500/20"
        />
        <Search className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>

      {/* Tours Table */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-950/80 border-b border-zinc-200 dark:border-zinc-800 font-mono text-zinc-500 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Expedition</th>
                <th className="py-3.5 px-4">Grade & Style</th>
                <th className="py-3.5 px-4">Duration & Alt</th>
                <th className="py-3.5 px-4">Base Price</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-medium">
              {filteredTours.map((t) => (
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
                        title="View Public Page"
                        className="p-1.5 text-zinc-400 hover:text-amber-500 transition-colors"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(t)}
                        title="Edit Tour"
                        className="p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(t.id, t.title)}
                        title="Delete Tour"
                        className="p-1.5 text-zinc-400 hover:text-rose-500 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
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
                {editingTour ? "Update Expedition" : "New Himalayan Itinerary"}
              </span>
              <h2 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white mt-1">
                {editingTour ? editingTour.title : "Create Tour"}
              </h2>
            </div>

            <form onSubmit={handleSaveTour} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                    Tour Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                    Slug
                  </label>
                  <input
                    type="text"
                    value={slug}
                    placeholder="auto-generated-from-title"
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                    Activity Style
                  </label>
                  <select
                    value={activityType}
                    onChange={(e) => setActivityType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm capitalize"
                  >
                    <option value="trekking">Trekking</option>
                    <option value="peak_climbing">Peak Climbing</option>
                    <option value="cultural_tour">Cultural Tour</option>
                    <option value="helicopter_tour">Helicopter Tour</option>
                    <option value="wildlife_safari">Wildlife Safari</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                    Difficulty Grade
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm capitalize"
                  >
                    <option value="easy">Easy</option>
                    <option value="moderate">Moderate</option>
                    <option value="challenging">Challenging</option>
                    <option value="strenuous">Strenuous</option>
                    <option value="extreme">Extreme</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                    Max Altitude (m)
                  </label>
                  <input
                    type="number"
                    value={maxAltitudeMeters}
                    onChange={(e) => setMaxAltitudeMeters(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                    Base Price (USD)
                  </label>
                  <input
                    type="number"
                    value={basePriceUsd}
                    onChange={(e) => setBasePriceUsd(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                    Publication Status
                  </label>
                  <select
                    value={isPublished ? "published" : "draft"}
                    onChange={(e) => setIsPublished(e.target.value === "published")}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  required
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                  Brief Overview
                </label>
                <textarea
                  rows={2}
                  value={overview}
                  onChange={(e) => setOverview(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm"
                />
              </div>

              {/* Rich-Text Editor for Detailed Description */}
              <RichTextEditor
                label="Detailed Expedition Itinerary & Overview"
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
                    : "Save Expedition"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ToursAdminPage() {
  return (
    <Suspense fallback={<div className="h-96 rounded-2xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />}>
      <ToursAdminContent />
    </Suspense>
  );
}
