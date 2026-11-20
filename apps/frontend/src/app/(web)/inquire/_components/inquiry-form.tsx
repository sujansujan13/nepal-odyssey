"use client";

import React, { useState } from "react";
import { useCreateInquiry } from "@/hooks/queries/use-travel";
import { CheckCircle2, Send, Sparkles } from "lucide-react";

export function InquiryForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [activityType, setActivityType] = useState("trekking");
  const [budgetTier, setBudgetTier] = useState<"standard" | "comfort" | "luxury">("comfort");
  const [travelersCount, setTravelersCount] = useState<number>(2);
  const [durationDays, setDurationDays] = useState<number>(14);
  const [estimatedDates, setEstimatedDates] = useState("");
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const createInquiryMutation = useCreateInquiry();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await createInquiryMutation.mutateAsync({
        fullName,
        email,
        phone,
        country,
        activityType,
        budgetTier,
        travelersCount,
        durationDays,
        estimatedDates,
        message,
      });

      setIsSuccess(true);
    } catch {
      // Error handled by mutation
    }
  };

  if (isSuccess) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-10 text-center shadow-xl max-w-2xl mx-auto">
        <CheckCircle2 className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
        <h3 className="font-serif text-3xl font-bold text-zinc-900 dark:text-white">
          Itinerary Inquiry Dispatched!
        </h3>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 mt-4 leading-relaxed">
          Thank you, <strong>{fullName}</strong>. Our senior Himalayan route architect has received
          your custom requirements. We will review weather feasibility, permit windows, and formulate
          a custom proposal within <strong>24 business hours</strong>.
        </p>
        <div className="mt-8">
          <button
            type="button"
            onClick={() => setIsSuccess(false)}
            className="px-6 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-sm hover:bg-amber-400"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-3xl p-8 sm:p-12 shadow-xl max-w-3xl mx-auto space-y-8"
    >
      {/* Group 1: Expedition Preferences */}
      <fieldset className="space-y-6">
        <legend className="font-serif text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2 pb-2 border-b border-zinc-200 dark:border-zinc-800 w-full">
          <Sparkles className="h-4 w-4 text-amber-500" />
          <span>1. Expedition Preferences</span>
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="inquiry-activity" className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
              Desired Travel Style
            </label>
            <select
              id="inquiry-activity"
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm font-medium focus:ring-2 focus:ring-amber-500/20"
            >
              <option value="trekking">High-Altitude Teahouse Trekking</option>
              <option value="peak_climbing">Trekking Peak Expedition (Mera / Island)</option>
              <option value="cultural_tour">Cultural & Heritage Exploration (Mustang / Bhutan)</option>
              <option value="helicopter_tour">Helicopter Sightseeing & Heli-Trek</option>
            </select>
          </div>

          <div>
            <label htmlFor="inquiry-budget" className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
              Service Tier
            </label>
            <select
              id="inquiry-budget"
              value={budgetTier}
              onChange={(e) => setBudgetTier(e.target.value as any)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm font-medium focus:ring-2 focus:ring-amber-500/20"
            >
              <option value="standard">Standard Expedition (Best Teahouses & Senior Guide)</option>
              <option value="comfort">Comfort Expedition (Upgraded Kathmandu Lodges & Private Jeep)</option>
              <option value="luxury">Luxury Immersion (Boutique Resorts, Helicopter Flights & Private Chef)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label htmlFor="inquiry-travelers" className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
              Estimated Travelers
            </label>
            <input
              id="inquiry-travelers"
              type="number"
              min={1}
              max={30}
              value={travelersCount}
              onChange={(e) => setTravelersCount(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div>
            <label htmlFor="inquiry-duration" className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
              Approx. Duration (Days)
            </label>
            <input
              id="inquiry-duration"
              type="number"
              min={3}
              max={60}
              value={durationDays}
              onChange={(e) => setDurationDays(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div>
            <label htmlFor="inquiry-dates" className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
              Target Month / Season
            </label>
            <input
              id="inquiry-dates"
              type="text"
              placeholder="e.g. October 2026"
              value={estimatedDates}
              onChange={(e) => setEstimatedDates(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
        </div>
      </fieldset>

      {/* Group 2: Contact Information */}
      <fieldset className="space-y-6">
        <legend className="font-serif text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2 pb-2 border-b border-zinc-200 dark:border-zinc-800 w-full">
          <span>2. Your Contact Details</span>
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="inquiry-name" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="inquiry-name"
              type="text"
              required
              placeholder="e.g. Claire Dupont"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div>
            <label htmlFor="inquiry-email" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              id="inquiry-email"
              type="email"
              required
              placeholder="claire@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="inquiry-phone" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Telephone / WhatsApp
            </label>
            <input
              id="inquiry-phone"
              type="tel"
              placeholder="+33 6 12 34 56 78"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div>
            <label htmlFor="inquiry-country" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Country of Residence
            </label>
            <input
              id="inquiry-country"
              type="text"
              placeholder="e.g. United Kingdom, USA, France"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
        </div>

        <div>
          <label htmlFor="inquiry-message" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
            Tell Us About Your Dream Journey <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="inquiry-message"
            required
            rows={4}
            placeholder="Share your goals, prior high-altitude experience, specific mountain peaks or cultural sights of interest, special milestone celebrations, or dietary preferences..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm focus:ring-2 focus:ring-amber-500/20"
          />
        </div>
      </fieldset>

      {createInquiryMutation.isError && (
        <div className="p-4 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs">
          An error occurred submitting your inquiry. Please ensure all required fields are filled.
        </div>
      )}

      <button
        type="submit"
        disabled={createInquiryMutation.isPending}
        className="w-full py-4 rounded-xl bg-amber-500 text-zinc-950 font-bold text-base hover:bg-amber-400 transition-all flex items-center justify-center gap-2 shadow-xl shadow-amber-500/20 disabled:opacity-50"
      >
        <Send className="h-4 w-4" />
        <span>{createInquiryMutation.isPending ? "Transmitting..." : "Request Tailored Itinerary"}</span>
      </button>
    </form>
  );
}
