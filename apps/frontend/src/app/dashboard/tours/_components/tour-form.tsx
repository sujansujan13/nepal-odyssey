"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm, FormProvider } from "react-hook-form";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  toast,
  stripHtml,
} from "@/components/ui";
import {
  useCreateTour,
  useUpdateTour,
  useCountries,
  useDestinations,
} from "@/hooks/queries/use-travel";
import {
  ArrowLeft,
  Save,
  Compass,
  DollarSign,
  Image as ImageIcon,
  CheckSquare,
  Calendar,
  HelpCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import type { ITour } from "@starter/types";
import {
  TourFormData,
  TourFormTab,
  DEFAULT_TOUR_FORM_VALUES,
} from "./tour-form.types";
import { TourOverviewTab } from "./tabs/tour-overview-tab";
import { TourLogisticsTab } from "./tabs/tour-logistics-tab";
import { TourMediaTab } from "./tabs/tour-media-tab";
import { TourSpecsTab } from "./tabs/tour-specs-tab";
import { TourItineraryTab } from "./tabs/tour-itinerary-tab";
import { TourFaqsTab } from "./tabs/tour-faqs-tab";

interface TourFormProps {
  initialData?: ITour | null;
  isEdit?: boolean;
}

export function TourForm({ initialData, isEdit = false }: TourFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TourFormTab>("overview");
  const [formError, setFormError] = useState<string | null>(null);

  const { data: countries = [] } = useCountries();
  const { data: destinations = [] } = useDestinations();

  const createTourMutation = useCreateTour();
  const updateTourMutation = useUpdateTour();

  // Normalize initial data or use sensible default presets
  const defaultValues: TourFormData = {
    ...DEFAULT_TOUR_FORM_VALUES,
    ...(initialData || {}),
    url: initialData?.url || (initialData?.slug ? `/tours/${initialData.slug}` : ""),
    countryId:
      (typeof initialData?.countryId === "object"
        ? (initialData.countryId as any)?._id
        : initialData?.countryId) ||
      countries[0]?.id ||
      "",
    destinationId:
      (typeof initialData?.destinationId === "object"
        ? (initialData.destinationId as any)?._id
        : initialData?.destinationId) ||
      destinations[0]?.id ||
      "",
    overview: initialData?.overview || DEFAULT_TOUR_FORM_VALUES.overview,
    descriptionMarkdown: initialData?.overview || DEFAULT_TOUR_FORM_VALUES.descriptionMarkdown,
    highlights: Array.isArray(initialData?.highlights)
      ? initialData.highlights.join("\n")
      : (initialData?.highlights as any) || DEFAULT_TOUR_FORM_VALUES.highlights,
    included: Array.isArray(initialData?.included)
      ? initialData.included.join("\n")
      : (initialData?.included as any) || DEFAULT_TOUR_FORM_VALUES.included,
    excluded: Array.isArray(initialData?.excluded)
      ? initialData.excluded.join("\n")
      : (initialData?.excluded as any) || DEFAULT_TOUR_FORM_VALUES.excluded,
    packingList: Array.isArray(initialData?.packingList)
      ? initialData.packingList.join("\n")
      : (initialData?.packingList as any) || DEFAULT_TOUR_FORM_VALUES.packingList,
    itinerary:
      initialData?.itinerary && initialData.itinerary.length > 0
        ? initialData.itinerary
        : DEFAULT_TOUR_FORM_VALUES.itinerary,
    faqs:
      initialData?.faqs && initialData.faqs.length > 0
        ? initialData.faqs
        : DEFAULT_TOUR_FORM_VALUES.faqs,
  };

  const methods = useForm<TourFormData>({
    defaultValues,
    mode: "onBlur",
  });

  const {
    handleSubmit,
    watch,
    formState: { errors },
  } = methods;

  const currentTitle = watch("title");
  const itineraryDays = watch("itinerary");
  const faqsList = watch("faqs");

  // Determine section error indicators for the tabs
  const hasOverviewError = Boolean(
    errors.title || errors.slug || errors.countryId || errors.destinationId,
  );
  const hasLogisticsError = Boolean(
    errors.durationDays ||
    errors.maxAltitudeMeters ||
    errors.basePriceUsd ||
    errors.groupSizeMin ||
    errors.groupSizeMax ||
    errors.startingPoint ||
    errors.endingPoint,
  );
  const hasMediaError = Boolean(errors.coverImage || errors.overview);
  const hasSpecsError = Boolean(
    errors.highlights || errors.included || errors.excluded,
  );
  const hasItineraryError = Boolean(errors.itinerary);
  const hasFaqsError = Boolean(errors.faqs);

  const parseListField = (val: unknown): string[] => {
    if (Array.isArray(val)) {
      return val
        .map((item) => (typeof item === "string" ? stripHtml(item).replace(/^[-*•]\s*/, "").trim() : String(item)))
        .filter(Boolean);
    }
    if (typeof val !== "string") return [];
    const trimmed = val.trim();
    if (!trimmed) return [];

    // If contains HTML list items <li>...</li>
    if (trimmed.includes("<li")) {
      const items = trimmed
        .split(/<\/?li[^>]*>/i)
        .map((s) => stripHtml(s).replace(/^[-*•]\s*/, "").trim())
        .filter(Boolean);
      if (items.length > 0) return items;
    }

    // If contains HTML paragraph tags <p>...</p>
    if (trimmed.includes("<p")) {
      const items = trimmed
        .split(/<\/?p[^>]*>/i)
        .map((s) => stripHtml(s).replace(/^[-*•]\s*/, "").trim())
        .filter(Boolean);
      if (items.length > 0) return items;
    }

    // Plain text newline-delimited lines
    return trimmed
      .split("\n")
      .map((s) => stripHtml(s).replace(/^[-*•]\s*/, "").trim())
      .filter(Boolean);
  };

  const onSubmit = async (values: TourFormData) => {
    setFormError(null);

    const targetCountryId = values.countryId || countries[0]?.id;
    const targetDestId = values.destinationId || destinations[0]?.id;

    if (!targetCountryId || !targetDestId) {
      setFormError("Please select both a valid Country and Destination Region.");
      setActiveTab("overview");
      return;
    }

    const payload = {
      ...values,
      countryId: targetCountryId,
      destinationId: targetDestId,
      activityType: values.activityType as any,
      difficulty: values.difficulty as any,
      url: values.url.trim() || undefined,
      slug:
        values.slug.trim() ||
        (values.url.trim()
          ? values.url.trim().split("/").filter(Boolean).pop()
          : "") ||
        values.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      thumbnailImage:
        values.thumbnailImage.trim() || values.coverImage.trim(),
      durationDays: Number(values.durationDays),
      maxAltitudeMeters: Number(values.maxAltitudeMeters),
      basePriceUsd: Number(values.basePriceUsd),
      groupSizeMin: Number(values.groupSizeMin),
      groupSizeMax: Number(values.groupSizeMax),
      overview: values.descriptionMarkdown?.trim() || values.overview?.trim(),
      highlights: parseListField(values.highlights),
      included: parseListField(values.included),
      excluded: parseListField(values.excluded),
      packingList: parseListField(values.packingList),
      faqs:
        values.faqs?.filter(
          (f) => f.question?.trim() && f.answer?.trim(),
        ) || [],
    };

    const promise =
      isEdit && initialData?.id
        ? updateTourMutation.mutateAsync({
          id: initialData.id,
          data: payload,
        })
        : createTourMutation.mutateAsync(payload);

    toast.promise(promise, {
      loading: isEdit ? "Updating expedition dossier..." : "Publishing new tour...",
      success: () => {
        router.push("/dashboard/tours");
        return `Tour "${values.title}" has been successfully ${isEdit ? "updated" : "published"}!`;
      },
      error: (err: any) => {
        const msg = err?.message || "Failed to persist tour. Please check inputs.";
        setFormError(msg);
        return msg;
      },
    });
  };

  const isPending =
    createTourMutation.isPending || updateTourMutation.isPending;

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit, (errs) => {
          toast.error("Please complete the required fields in the highlighted tabs.");
          // Switch to the first tab that has an error on invalid submit
          if (errs.title || errs.slug || errs.countryId || errs.destinationId) {
            setActiveTab("overview");
          } else if (
            errs.durationDays ||
            errs.maxAltitudeMeters ||
            errs.basePriceUsd ||
            errs.startingPoint ||
            errs.endingPoint
          ) {
            setActiveTab("logistics");
          } else if (errs.coverImage || errs.overview) {
            setActiveTab("media");
          } else if (errs.itinerary) {
            setActiveTab("itinerary");
          } else if (errs.faqs) {
            setActiveTab("faqs");
          }
        })}
        className="space-y-6 max-w-5xl mx-auto pb-16"
      >
        {/* Top Sticky Header & Submission Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 sticky top-16 z-20 bg-zinc-50/95 dark:bg-zinc-950/95 backdrop-blur-md py-3.5 border-b border-zinc-200 dark:border-zinc-800 -mx-4 px-4 sm:-mx-6 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/tours"
              className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400 transition-colors"
              title="Return to Tours Catalog"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <span className="text-[10px] font-mono uppercase text-amber-500 font-bold">
                {isEdit ? "Expedition Studio • Edit Mode" : "Expedition Studio • New Tour"}
              </span>
              <h1 className="font-serif text-lg sm:text-xl font-bold text-zinc-900 dark:text-white leading-tight line-clamp-1">
                {currentTitle || (isEdit ? "Edit Tour" : "New Tour")}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard/tours"
              className="px-3.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 transition-colors shadow-xs disabled:opacity-50"
            >
              {isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              <span>
                {isPending
                  ? "Saving..."
                  : isEdit
                    ? "Update Tour"
                    : "Publish Tour"}
              </span>
            </button>
          </div>
        </div>

        {/* Global Error Banner */}
        {formError && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-mono flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {/* Industry-Standard Tabbed Navigation */}
        <Tabs
          value={activeTab}
          onValueChange={(val) => setActiveTab(val as TourFormTab)}
        >
          <TabsList className="w-full justify-start">
            <TabsTrigger
              value="overview"
              icon={<Compass className="h-4 w-4" />}
              hasError={hasOverviewError}
            >
              Overview & Routing
            </TabsTrigger>

            <TabsTrigger
              value="logistics"
              icon={<DollarSign className="h-4 w-4" />}
              hasError={hasLogisticsError}
            >
              Logistics & Pricing
            </TabsTrigger>

            <TabsTrigger
              value="media"
              icon={<ImageIcon className="h-4 w-4" />}
              hasError={hasMediaError}
            >
              Media & Narrative
            </TabsTrigger>

            <TabsTrigger
              value="specs"
              icon={<CheckSquare className="h-4 w-4" />}
              hasError={hasSpecsError}
            >
              Specifications & Gear
            </TabsTrigger>

            <TabsTrigger
              value="itinerary"
              icon={<Calendar className="h-4 w-4" />}
              badge={itineraryDays?.length || 0}
              hasError={hasItineraryError}
            >
              Itinerary Builder
            </TabsTrigger>

            <TabsTrigger
              value="faqs"
              icon={<HelpCircle className="h-4 w-4" />}
              badge={faqsList?.length || 0}
              hasError={hasFaqsError}
            >
              FAQs
            </TabsTrigger>
          </TabsList>

          {/* Tab Content Panels */}
          <TabsContent value="overview">
            <TourOverviewTab />
          </TabsContent>

          <TabsContent value="logistics">
            <TourLogisticsTab />
          </TabsContent>

          <TabsContent value="media">
            <TourMediaTab />
          </TabsContent>

          <TabsContent value="specs">
            <TourSpecsTab />
          </TabsContent>

          <TabsContent value="itinerary">
            <TourItineraryTab />
          </TabsContent>

          <TabsContent value="faqs">
            <TourFaqsTab />
          </TabsContent>
        </Tabs>

        {/* Bottom Actions Bar */}
        <div className="flex items-center justify-between pt-6 border-t border-zinc-200 dark:border-zinc-800">
          <Link
            href="/dashboard/tours"
            className="text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
          >
            &larr; Return to Tour Catalog
          </Link>

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 transition-colors shadow-xs disabled:opacity-50"
          >
            {isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>
              {isPending
                ? "Saving..."
                : isEdit
                  ? "Update Tour"
                  : "Save & Publish Tour"}
            </span>
          </button>
        </div>
      </form>
    </FormProvider>
  );
}
