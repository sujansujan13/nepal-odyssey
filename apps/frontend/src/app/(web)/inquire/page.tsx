import type { Metadata } from "next";
import { InquiryForm } from "./_components/inquiry-form";

export const metadata: Metadata = {
  title: "Tailor-Made Expeditions — Nepal Odyssey",
  description:
    "Design a bespoke Himalayan itinerary with our senior expedition leaders. Private departures, customized pacing, and luxury logistics.",
};

export default function InquirePage() {
  return (
    <div className="py-16 bg-zinc-50 dark:bg-zinc-950 min-h-screen transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-semibold mb-2">
            Bespoke Expedition Design
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Plan Your Odyssey
          </h1>
          <p className="mt-4 text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Every journey in the Himalayas is unique. Tell us your vision, and our certified Sherpa
            mountaineers and route planners will construct a private day-by-day expedition tailored
            precisely to your fitness and aspirations.
          </p>
        </div>

        <InquiryForm />
      </div>
    </div>
  );
}
