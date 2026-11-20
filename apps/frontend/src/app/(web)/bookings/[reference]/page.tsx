"use client";

import React, { use, useState, Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useBooking } from "@/hooks/queries/use-travel";
import { PAYMENT_STATUS } from "@starter/types";
import {
  Calendar,
  Clock,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Copy,
  Printer,
  Mail,
  ArrowLeft,
  Users,
  Compass,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BookingPageProps {
  params: Promise<{ reference: string }>;
}

function BookingDossierContent({ params }: BookingPageProps) {
  const { reference } = use(params);
  const { data: booking, isLoading, isError } = useBooking(reference);
  const [copied, setCopied] = useState(false);

  if (isLoading) {
    return (
      <div className="py-24 max-w-5xl mx-auto px-4 sm:px-6">
        <div className="h-64 rounded-3xl bg-zinc-200 dark:bg-zinc-800 animate-pulse mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-10 w-2/3 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-lg" />
            <div className="h-48 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-2xl" />
          </div>
          <div className="h-80 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !booking) {
    notFound();
  }

  const tour = typeof booking.tourId === "object" ? (booking.tourId as any) : null;

  const handleCopyRef = () => {
    navigator.clipboard.writeText(booking.bookingReference);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="py-12 bg-zinc-50 dark:bg-zinc-950 min-h-screen transition-colors pb-24 print:bg-white print:text-black">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Navigation & Breadcrumb */}
        <div className="flex items-center justify-between mb-8 print:hidden">
          <Link
            href="/tours"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-500 hover:text-amber-500 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Expeditions</span>
          </Link>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:border-amber-500 transition-colors shadow-sm"
          >
            <Printer className="h-3.5 w-3.5 text-amber-500" />
            <span>Print Dossier</span>
          </button>
        </div>

        {/* Hero Dossier Banner */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-3xl p-6 sm:p-8 shadow-xl mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-zinc-100 dark:border-zinc-800">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold mb-1">
                Official Expedition Dossier
              </div>
              <h1 className="font-serif text-2xl sm:text-4xl font-bold text-zinc-900 dark:text-white">
                {tour?.title || "Himalayan Expedition"}
              </h1>
            </div>

            {/* Reference Badge with Copy */}
            <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800/80 px-4 py-2 rounded-2xl border border-zinc-200 dark:border-zinc-700">
              <span className="text-xs font-mono text-zinc-500 uppercase">Ref:</span>
              <span className="font-mono text-sm sm:text-base font-bold text-amber-500 tracking-wider">
                {booking.bookingReference}
              </span>
              <button
                type="button"
                onClick={handleCopyRef}
                title="Copy reference code"
                className="p-1.5 text-zinc-400 hover:text-amber-500 transition-colors"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              {copied && <span className="text-[10px] font-mono text-emerald-500">Copied!</span>}
            </div>
          </div>

          {/* Status Badges Strip */}
          <div className="flex flex-wrap items-center gap-3 pt-6 text-xs font-mono">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold border border-amber-500/20 uppercase">
              <Clock className="h-3.5 w-3.5" />
              <span>Booking Status: {booking.bookingStatus}</span>
            </div>

            <div
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold border uppercase",
                booking.paymentStatus === PAYMENT_STATUS.FULLY_PAID || booking.paymentStatus === PAYMENT_STATUS.DEPOSIT_PAID
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700",
              )}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Payment: {booking.paymentStatus.replace("_", " ")}</span>
            </div>

            <div className="flex items-center gap-1.5 text-zinc-500 ml-auto">
              <Calendar className="h-3.5 w-3.5" />
              <span>
                {booking.startDate} &rarr; {booking.endDate}
              </span>
            </div>
          </div>
        </div>

        {/* Content Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Party Manifest & Protocols */}
          <div className="lg:col-span-2 space-y-8">
            {/* Manifest */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 text-zinc-900 dark:text-white font-serif font-bold text-lg mb-4">
                <Users className="h-5 w-5 text-amber-500" />
                <h2>Traveler Manifest</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-800">
                  <div className="text-zinc-500 uppercase text-[10px] mb-1">Lead Traveler</div>
                  <div className="font-bold text-zinc-900 dark:text-white text-sm">
                    {booking.leadTraveler.fullName}
                  </div>
                  <div className="text-zinc-500 mt-1">{booking.leadTraveler.nationality}</div>
                </div>

                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-800">
                  <div className="text-zinc-500 uppercase text-[10px] mb-1">Contact Channel</div>
                  <div className="font-bold text-zinc-900 dark:text-white text-sm truncate">
                    {booking.leadTraveler.email}
                  </div>
                  <div className="text-zinc-500 mt-1">{booking.leadTraveler.phone || "No phone provided"}</div>
                </div>
              </div>

              {booking.specialRequests && (
                <div className="mt-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-800">
                  <div className="text-zinc-500 uppercase text-[10px] font-mono mb-1">Special Requests & Dietary Notes</div>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {booking.specialRequests}
                  </p>
                </div>
              )}
            </div>

            {/* Pre-Departure Readiness Checklist */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 text-zinc-900 dark:text-white font-serif font-bold text-lg mb-2">
                <FileText className="h-5 w-5 text-amber-500" />
                <h2>Pre-Departure Readiness Checklist</h2>
              </div>
              <p className="text-xs text-zinc-500 mb-6">
                Please complete these prerequisites before arriving at Tribhuvan International Airport (KTM).
              </p>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-800">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-zinc-900 dark:text-white block font-sans">
                      1. High-Altitude Medical Insurance
                    </strong>
                    <span className="text-zinc-600 dark:text-zinc-400">
                      Must explicitly cover emergency helicopter evacuation up to 6,000 meters. Submit your policy copy to operations@nepalodyssey.com.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-800">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-zinc-900 dark:text-white block font-sans">
                      2. Passport Validity (6+ Months)
                    </strong>
                    <span className="text-zinc-600 dark:text-zinc-400">
                      Ensure at least two blank visa pages. Nepal on-arrival visas can be pre-filled online or secured at Kathmandu customs.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-800">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-zinc-900 dark:text-white block font-sans">
                      3. Acclimatization Fitness & Gear Audit
                    </strong>
                    <span className="text-zinc-600 dark:text-zinc-400">
                      Review our mandatory equipment list: four-season sleeping bag (-20°C rating), waterproof shell, and broken-in alpine boots.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Wilderness Safety Protocols */}
            <div className="bg-gradient-to-br from-amber-500/10 via-zinc-900/10 to-transparent border border-amber-500/20 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-mono text-xs uppercase font-bold mb-2">
                <Compass className="h-4 w-4" />
                <span>Wilderness Medical Standards</span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Your expedition is equipped with medical-grade oxygen canisters, Gamow bags, pulse oximeters, and comprehensive trauma kits. Our lead Sherpa guides hold Wilderness First Responder (WFR) certification and maintain continuous satellite dispatch with Kathmandu medical directors.
              </p>
            </div>
          </div>

          {/* Right Column: Financial Summary & Support */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm">
              <h3 className="font-serif font-bold text-lg text-zinc-900 dark:text-white mb-4">
                Financial Summary
              </h3>

              <div className="space-y-3 text-xs font-mono pb-4 border-b border-zinc-100 dark:border-zinc-800">
                <div className="flex justify-between text-zinc-500">
                  <span>Travelers:</span>
                  <span className="font-bold text-zinc-900 dark:text-white">{booking.travelersCount} Person(s)</span>
                </div>
                <div className="flex justify-between text-zinc-500">
                  <span>Total Value:</span>
                  <span className="font-bold text-zinc-900 dark:text-white">
                    ${booking.totalAmountUsd.toLocaleString()} USD
                  </span>
                </div>
                <div className="flex justify-between text-zinc-500">
                  <span>Deposit Required (20%):</span>
                  <span className="font-bold text-amber-500">
                    ${booking.depositAmountUsd.toLocaleString()} USD
                  </span>
                </div>
              </div>

              <div className="pt-4 space-y-2">
                <div className="text-[11px] font-mono uppercase text-zinc-400">Payment Channel</div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Our operations team will issue an encrypted wire transfer invoice or secure card payment link to <strong>{booking.leadTraveler.email}</strong> to finalize your 20% deposit.
                </p>
              </div>
            </div>

            {/* Assistance Card */}
            <div className="p-6 rounded-2xl bg-zinc-900 text-white dark:bg-zinc-950 border border-zinc-800 shadow-md">
              <h4 className="font-serif font-bold text-base mb-2 flex items-center gap-2 text-amber-400">
                <Mail className="h-4 w-4" />
                <span>Expedition Concierge</span>
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                Need to adjust flight connections in Lukla, upgrade to luxury teahouse lodges, or schedule an acclimatization consultation?
              </p>
              <a
                href={`mailto:info@nepalodyssey.com?subject=Inquiry for Ref ${booking.bookingReference}`}
                className="w-full inline-block text-center py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-xs hover:bg-amber-400 transition-colors"
              >
                Message Expedition Lead
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookingDossierPage({ params }: BookingPageProps) {
  return (
    <Suspense
      fallback={
        <div className="py-24 max-w-5xl mx-auto px-4 sm:px-6">
          <div className="h-64 rounded-3xl bg-zinc-200 dark:bg-zinc-800 animate-pulse mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-10 w-2/3 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-lg" />
              <div className="h-48 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-2xl" />
            </div>
            <div className="h-80 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-2xl" />
          </div>
        </div>
      }
    >
      <BookingDossierContent params={params} />
    </Suspense>
  );
}
