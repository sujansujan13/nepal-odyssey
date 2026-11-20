import React from "react";
import { ShieldCheck, Stethoscope, HeartHandshake, Compass } from "lucide-react";

export function BrandPillars() {
  const pillars = [
    {
      icon: Stethoscope,
      title: "Wilderness Medical Protocols",
      description:
        "Every expedition carries pulse oximeters for twice-daily SpO2 logs, comprehensive high-altitude medical kits, and portable emergency oxygen.",
    },
    {
      icon: HeartHandshake,
      title: "Ethical Porter Welfare",
      description:
        "We are proud signatories to the International Porter Protection Group. Strict weight limits, fair living wages, and high-altitude mountain gear for all crew.",
    },
    {
      icon: Compass,
      title: "Master Sherpa Leadership",
      description:
        "Our head guides are homegrown Khumbu and Rolwaling mountaineers with multiple 8,000-meter summits and decades of intuitive weather judgment.",
    },
    {
      icon: ShieldCheck,
      title: "Private Tailor-Made Flexibility",
      description:
        "Never get pushed into crowded mega-groups. We maintain intimate expedition ratios (average 6 guests) and design custom private departures.",
    },
  ];

  return (
    <section className="py-20 bg-zinc-900 text-white border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold mb-2">
            The Odyssey Standard
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
            How We Expedite Differently
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {pillars.map((pillar, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-zinc-800/60 border border-zinc-700/60 flex flex-col gap-4 hover:border-amber-500/50 transition-colors"
            >
              <div className="h-12 w-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <pillar.icon className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-lg font-bold">{pillar.title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{pillar.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
