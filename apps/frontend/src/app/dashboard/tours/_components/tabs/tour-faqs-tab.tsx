"use client";

import React from "react";
import { useFormContext, useFieldArray, type FieldErrors } from "react-hook-form";
import {
  TextField,
  TextArea,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui";
import {
  HelpCircle,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Sparkles,
  MessageSquare,
  Lightbulb,
} from "lucide-react";
import type { TourFormData } from "../tour-form.types";
import { cn } from "@/lib/utils";

// ============================================================================
// Types & Constants
// ============================================================================

interface FaqItemCardProps {
  index: number;
  totalCount: number;
  register: any;
  errors: FieldErrors<TourFormData>;
  watchedQuestion?: string;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onRemove: (index: number) => void;
}

interface FaqEmptyStateProps {
  onAddFaq: () => void;
  onAddPreset: (question: string, answer: string) => void;
}

interface FaqBottomAddProps {
  nextNumber: number;
  onAddFaq: () => void;
}

const FAQ_SUGGESTION_PRESETS = [
  {
    label: "Altitude & Acclimatization",
    question: "What is the acclimatization schedule and altitude safety protocol?",
    answer:
      "Our itinerary includes scheduled acclimatization rest days and follows the 'climb high, sleep low' principle. Guides carry pulse oximeters and first-aid oxygen cylinders at all times.",
  },
  {
    label: "Packing & Gear Rental",
    question: "What gear do I need to bring versus rent in Kathmandu?",
    answer:
      "You should bring your own broken-in trekking boots, base layers, and prescription medications. High-grade down jackets, 4-season sleeping bags, and trekking poles can easily be rented in Kathmandu.",
  },
  {
    label: "Evacuation & Insurance",
    question: "What travel insurance policy is required for this expedition?",
    answer:
      "A comprehensive mountaineering/trekking travel insurance policy that explicitly covers emergency helicopter evacuation up to 6,000m is strictly mandatory for all participants.",
  },
  {
    label: "Meals & Drinking Water",
    question: "What meals are provided and how is drinking water treated?",
    answer:
      "All meals (breakfast, lunch, dinner) along the route are provided, featuring nutritious Nepalese and continental options. Boiled and filtered drinking water is available at all lodges.",
  },
];

// ============================================================================
// Subcomponent: Individual FAQ Card (Modular Unit)
// ============================================================================

function FaqItemCard({
  index,
  totalCount,
  register,
  errors,
  watchedQuestion,
  onMoveUp,
  onMoveDown,
  onRemove,
}: FaqItemCardProps) {
  const faqNumber = index + 1;
  const isFirst = index === 0;
  const isLast = index === totalCount - 1;

  return (
    <div className="group relative p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/60 hover:border-amber-500/30 transition-all shadow-xs space-y-4">
      {/* FAQ Header with Number Badge, Preview, and Action Controls */}
      <div className="flex items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800/60 pb-3">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-400 font-mono font-bold text-xs tracking-wider shrink-0">
            FAQ #{faqNumber < 10 ? `0${faqNumber}` : faqNumber}
          </span>

          {watchedQuestion?.trim() ? (
            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium truncate max-w-sm hidden sm:inline">
              &ldquo;{watchedQuestion}&rdquo;
            </span>
          ) : (
            <span className="text-xs font-mono text-zinc-400 hidden sm:inline">
              New Question Entry
            </span>
          )}
        </div>

        {/* Reorder and Delete Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onMoveUp(index)}
            disabled={isFirst}
            title="Move Question Up"
            aria-label={`Move FAQ ${faqNumber} Up`}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-20 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onMoveDown(index)}
            disabled={isLast}
            title="Move Question Down"
            aria-label={`Move FAQ ${faqNumber} Down`}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-20 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ChevronDown className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onRemove(index)}
            aria-label={`Delete FAQ ${faqNumber}`}
            title={`Delete FAQ ${faqNumber}`}
            className="inline-flex items-center gap-1 p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors text-xs font-medium ml-1 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            <span className="hidden md:inline">Delete</span>
          </button>
        </div>
      </div>

      {/* Question and Answer Inputs */}
      <div className="space-y-4">
        <TextField
          label="Question"
          required
          leftIcon={<HelpCircle className="h-4 w-4 text-amber-500" />}
          placeholder="e.g. What is the acclimatization schedule and altitude safety protocol?"
          error={errors.faqs?.[index]?.question?.message}
          {...register(`faqs.${index}.question` as const, {
            required: "Question is required",
            minLength: { value: 5, message: "Question must be at least 5 characters" },
          })}
        />

        <TextArea
          label="Answer"
          rows={3}
          required
          placeholder="Provide a clear, reassuring, and detailed answer for your guests..."
          error={errors.faqs?.[index]?.answer?.message}
          {...register(`faqs.${index}.answer` as const, {
            required: "Answer is required",
            minLength: { value: 10, message: "Answer must be at least 10 characters" },
          })}
        />
      </div>
    </div>
  );
}

// ============================================================================
// Subcomponent: Empty State with Quick-Add Presets
// ============================================================================

function FaqEmptyState({ onAddFaq, onAddPreset }: FaqEmptyStateProps) {
  return (
    <div className="p-8 sm:p-10 text-center rounded-2xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/40 space-y-5">
      <div className="inline-flex p-3 rounded-2xl bg-amber-500/10 text-amber-500">
        <HelpCircle className="h-8 w-8" />
      </div>

      <div className="space-y-1">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          No FAQs Configured Yet
        </h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
          Address common traveler questions regarding altitude fitness, gear rentals, helicopter evacuation, and meals.
        </p>
      </div>

      <div>
        <button
          type="button"
          onClick={onAddFaq}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold text-xs shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add First FAQ</span>
        </button>
      </div>

      {/* 1-Click Common Question Presets */}
      <div className="pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60 max-w-xl mx-auto">
        <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center justify-center gap-1.5 mb-2.5">
          <Sparkles className="h-3 w-3 text-amber-500" />
          <span>Or Quick-Insert Common Expedition Topics</span>
        </span>

        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {FAQ_SUGGESTION_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onAddPreset(preset.question, preset.answer)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-zinc-900 hover:bg-amber-500/10 text-zinc-700 dark:text-zinc-300 hover:text-amber-700 dark:hover:text-amber-400 border border-zinc-200 dark:border-zinc-800 hover:border-amber-500/30 transition-all cursor-pointer font-medium"
            >
              <Lightbulb className="h-3 w-3 text-amber-500" />
              <span>+ {preset.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Subcomponent: Prominent Bottom Add FAQ Button
// ============================================================================

function FaqBottomAddButton({ nextNumber, onAddFaq }: FaqBottomAddProps) {
  return (
    <div className="pt-2">
      <button
        type="button"
        onClick={onAddFaq}
        className="w-full py-4 px-6 rounded-2xl border-2 border-dashed border-amber-500/40 hover:border-amber-500 bg-amber-500/5 hover:bg-amber-500/10 dark:bg-amber-500/5 dark:hover:bg-amber-500/15 text-amber-700 dark:text-amber-400 transition-all flex flex-col sm:flex-row items-center justify-between gap-3 group cursor-pointer shadow-xs"
      >
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform">
            <Plus className="h-5 w-5" />
          </span>
          <div className="text-left">
            <div className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <span>Add FAQ #{nextNumber}</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold">
                Next Entry
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Provide reassurance on logistics, safety policies, or gear for prospective adventurers.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold text-xs shadow-xs transition-colors shrink-0">
          <Plus className="h-4 w-4" />
          <span>Add FAQ #{nextNumber}</span>
        </span>
      </button>
    </div>
  );
}

// ============================================================================
// Main Tab Orchestrator Component
// ============================================================================

export function TourFaqsTab() {
  const {
    register,
    control,
    watch,
    formState: { errors },
  } = useFormContext<TourFormData>();

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "faqs",
  });

  const watchedFaqs = watch("faqs") || [];
  const totalCount = fields.length;

  const handleAddFaq = () => {
    append({
      question: "",
      answer: "",
    });
  };

  const handleAddPreset = (question: string, answer: string) => {
    append({
      question,
      answer,
    });
  };

  const handleMoveUp = (index: number) => {
    if (index > 0) {
      move(index, index - 1);
    }
  };

  const handleMoveDown = (index: number) => {
    if (index < totalCount - 1) {
      move(index, index + 1);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        {/* Header Ribbon with Dynamic Count Badge */}
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-zinc-100 dark:border-zinc-800/80">
          <div>
            <div className="flex items-center gap-2 text-amber-500">
              <HelpCircle className="h-5 w-5" />
              <CardTitle>Frequently Asked Questions (FAQs)</CardTitle>
            </div>
            <CardDescription className="mt-1">
              Address common traveler inquiries regarding high-altitude fitness, gear rentals, permits, and food.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono select-none">
            <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold border border-amber-500/20">
              {totalCount} {totalCount === 1 ? "FAQ" : "FAQs"} Configured
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pt-6">
          {totalCount === 0 ? (
            <FaqEmptyState
              onAddFaq={handleAddFaq}
              onAddPreset={handleAddPreset}
            />
          ) : (
            <div className="space-y-4">
              {/* FAQ Cards List */}
              {fields.map((fieldItem, index) => (
                <FaqItemCard
                  key={fieldItem.id}
                  index={index}
                  totalCount={totalCount}
                  register={register}
                  errors={errors}
                  watchedQuestion={watchedFaqs[index]?.question}
                  onMoveUp={handleMoveUp}
                  onMoveDown={handleMoveDown}
                  onRemove={remove}
                />
              ))}

              {/* Requirement: Prominent ADD button positioned at the BOTTOM */}
              <FaqBottomAddButton
                nextNumber={totalCount + 1}
                onAddFaq={handleAddFaq}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
