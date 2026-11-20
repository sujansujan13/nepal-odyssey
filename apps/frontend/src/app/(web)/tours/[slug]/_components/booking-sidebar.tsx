"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { ITour } from "@starter/types";
import { useCreateBooking } from "@/hooks/queries/use-travel";
import { Calendar, Users, ShieldCheck, CheckCircle2, ArrowRight, X } from "lucide-react";

interface BookingSidebarProps {
  tour: ITour;
}

export function BookingSidebar({ tour }: BookingSidebarProps) {
  const [selectedDepartureId, setSelectedDepartureId] = useState<string>(
    tour.departures?.[0]?.id || "",
  );
  const [travelersCount, setTravelersCount] = useState<number>(2);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Form State
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [nationality, setNationality] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [bookingSuccessRef, setBookingSuccessRef] = useState<string | null>(null);

  const createBookingMutation = useCreateBooking();

  const selectedDeparture = tour.departures?.find((d) => d.id === selectedDepartureId);
  const pricePerPerson = selectedDeparture?.priceOverrideUsd || tour.basePriceUsd;
  const totalPrice = pricePerPerson * travelersCount;
  const depositPrice = Math.round(totalPrice * 0.2);

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();

    const startDate = selectedDeparture?.startDate || new Date().toISOString().split("T")[0];
    const endDate = selectedDeparture?.endDate || new Date().toISOString().split("T")[0];

    try {
      const res = await createBookingMutation.mutateAsync({
        tourId: tour.id,
        departureDateId: selectedDepartureId || undefined,
        startDate,
        endDate,
        travelersCount,
        leadTraveler: {
          fullName,
          email,
          phone,
          nationality,
        },
        specialRequests,
        totalAmountUsd: totalPrice,
        depositAmountUsd: depositPrice,
        bookingStatus: "pending",
        paymentStatus: "unpaid",
      });

      setBookingSuccessRef(res.bookingReference);
    } catch {
      // Error is surfaced via mutation state
    }
  };

  return (
    <>
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-6 shadow-xl sticky top-24">
        <div className="pb-4 mb-5 border-b border-zinc-100 dark:border-zinc-800">
          <span className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            Investment per person
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold font-serif text-zinc-900 dark:text-white">
              ${pricePerPerson.toLocaleString()}
            </span>
            <span className="text-xs font-mono text-zinc-500">USD</span>
          </div>
        </div>

        <div className="space-y-4">
          {/* Departures Selector */}
          <div>
            <label htmlFor="departure-select" className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
              Scheduled Departure
            </label>
            {tour.departures && tour.departures.length > 0 ? (
              <select
                id="departure-select"
                value={selectedDepartureId}
                onChange={(e) => setSelectedDepartureId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-amber-500/20"
              >
                {tour.departures.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.startDate} to {d.endDate} ({d.totalSeats - d.bookedSeats} seats left)
                  </option>
                ))}
              </select>
            ) : (
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 text-xs font-mono text-zinc-500">
                Custom dates available on request
              </div>
            )}
          </div>

          {/* Travelers Counter */}
          <div>
            <label htmlFor="travelers-counter" className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
              Party Size
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTravelersCount(Math.max(1, travelersCount - 1))}
                className="h-10 w-10 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                -
              </button>
              <div className="flex-1 text-center font-bold text-sm text-zinc-900 dark:text-white font-mono">
                {travelersCount} {travelersCount === 1 ? "Traveler" : "Travelers"}
              </div>
              <button
                type="button"
                onClick={() => setTravelersCount(travelersCount + 1)}
                className="h-10 w-10 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                +
              </button>
            </div>
          </div>

          {/* Breakdown */}
          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-800/80 space-y-2 text-xs">
            <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
              <span>Total Price:</span>
              <span className="font-bold text-zinc-900 dark:text-white">${totalPrice.toLocaleString()} USD</span>
            </div>
            <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
              <span>Deposit to lock (20%):</span>
              <span className="font-bold text-amber-500">${depositPrice.toLocaleString()} USD</span>
            </div>
          </div>

          {/* Booking CTA */}
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="w-full py-3.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-sm hover:bg-amber-400 transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
          >
            <span>Reserve Your Expedition</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="pt-2 flex items-center justify-center gap-2 text-center text-[11px] font-mono text-zinc-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            <span>Risk-Free: Flexible rescheduling policy</span>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                setBookingSuccessRef(null);
              }}
              className="absolute top-4 right-4 p-2 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            {bookingSuccessRef ? (
              <div className="text-center py-8">
                <CheckCircle2 className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
                <h3 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white">
                  Expedition Reserved!
                </h3>
                <div className="mt-3 p-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 inline-block font-mono text-sm font-bold text-amber-500">
                  Ref: {bookingSuccessRef}
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-4 leading-relaxed">
                  We have dispatched a formal confirmation email to <strong>{email}</strong>. Our senior expedition
                  leader will contact you within 24 hours with your comprehensive pre-trip dossier.
                </p>
                <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link
                    href={`/bookings/${bookingSuccessRef}`}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-sm hover:bg-amber-400 transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20"
                  >
                    <span>View Expedition Dossier</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      setBookingSuccessRef(null);
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold text-sm hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <span className="text-xs font-mono uppercase text-amber-500 font-semibold">
                    Reserve Dates
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white mt-1">
                    {tour.title}
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1">
                    {travelersCount} Travelers • Total: ${totalPrice.toLocaleString()} USD
                  </p>
                </div>

                <form onSubmit={handleSubmitBooking} className="space-y-4">
                  <div>
                    <label htmlFor="lead-name" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      Lead Traveler Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="lead-name"
                      type="text"
                      required
                      placeholder="e.g. Marcus Sterling"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm focus:ring-2 focus:ring-amber-500/20"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="lead-email" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="lead-email"
                        type="email"
                        required
                        placeholder="marcus@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm focus:ring-2 focus:ring-amber-500/20"
                      />
                    </div>

                    <div>
                      <label htmlFor="lead-nationality" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                        Nationality <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="lead-nationality"
                        type="text"
                        required
                        placeholder="e.g. British, French"
                        value={nationality}
                        onChange={(e) => setNationality(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm focus:ring-2 focus:ring-amber-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="lead-phone" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      Phone Number (with country code)
                    </label>
                    <input
                      id="lead-phone"
                      type="tel"
                      placeholder="+44 7700 900077"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm focus:ring-2 focus:ring-amber-500/20"
                    />
                  </div>

                  <div>
                    <label htmlFor="lead-requests" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      Special Requests or Dietary Notes
                    </label>
                    <textarea
                      id="lead-requests"
                      rows={2}
                      placeholder="e.g. Vegetarian, Celebrating milestone anniversary, twin beds preferred..."
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm focus:ring-2 focus:ring-amber-500/20"
                    />
                  </div>

                  {createBookingMutation.isError && (
                    <div className="p-3 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs">
                      Unable to complete booking. Please verify your details or contact us directly.
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={createBookingMutation.isPending}
                    className="w-full py-3.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-sm hover:bg-amber-400 transition-all disabled:opacity-50"
                  >
                    {createBookingMutation.isPending ? "Confirming..." : "Submit Reservation"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
