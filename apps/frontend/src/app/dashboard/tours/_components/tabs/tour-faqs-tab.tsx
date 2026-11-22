"use client";

import React from "react";
import { useFormContext, useFieldArray } from "react-hook-form";
import {
  TextField,
  TextArea,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui";
import { HelpCircle, Plus, Trash2, HelpCircle as FaqIcon } from "lucide-react";
import type { TourFormData } from "../tour-form.types";

export function TourFaqsTab() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<TourFormData>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "faqs",
  });

  const handleAddFaq = () => {
    append({
      question: "",
      answer: "",
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div>
            <div className="flex items-center gap-2 text-amber-500">
              <HelpCircle className="h-4 w-4" />
              <CardTitle>Frequently Asked Questions (FAQs)</CardTitle>
            </div>
            <CardDescription>
              Address common traveler inquiries regarding high-altitude fitness, gear rentals, permits, and food.
            </CardDescription>
          </div>

          <button
            type="button"
            onClick={handleAddFaq}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 font-mono text-xs font-bold transition-colors border border-amber-500/30"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add FAQ</span>
          </button>
        </CardHeader>

        <CardContent className="space-y-4 pt-1">
          {fields.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 space-y-3">
              <FaqIcon className="h-8 w-8 text-zinc-400 mx-auto stroke-1" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                  No FAQs Configured
                </p>
                <p className="text-xs text-zinc-500 max-w-md mx-auto">
                  Provide prospective travelers with answers about medical emergencies, physical fitness, weather, and logistics.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddFaq}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 transition-colors shadow-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add First FAQ</span>
              </button>
            </div>
          ) : (
            fields.map((fieldItem, index) => {
              const faqNumber = index + 1;
              return (
                <div
                  key={fieldItem.id}
                  className="p-4 sm:p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 space-y-3 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 font-mono font-bold text-xs">
                      FAQ #{faqNumber}
                    </span>

                    <button
                      type="button"
                      onClick={() => remove(index)}
                      aria-label={`Remove FAQ ${faqNumber}`}
                      className="inline-flex items-center gap-1 p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors text-xs font-medium"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    <TextField
                      label="Question"
                      required
                      placeholder="e.g. What is the acclimatization schedule and safety protocol?"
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
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
