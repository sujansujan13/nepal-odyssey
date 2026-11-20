"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useAdminBookings, useUpdateBookingStatus } from "@/hooks/queries/use-travel";
import {
  CalendarCheck2,
  Clock,
  ShieldCheck,
  CheckCircle,
  XCircle,
  ExternalLink,
  Filter,
  DollarSign,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_FILTERS = [
  { id: "all", label: "All Reservations" },
  { id: "pending", label: "Pending" },
  { id: "confirmed", label: "Confirmed" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

function BookingsAdminContent() {
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const filterParam = selectedStatus === "all" ? undefined : selectedStatus;

  const { data, isLoading } = useAdminBookings({ status: filterParam, limit: 100 });
  const updateStatusMutation = useUpdateBookingStatus();

  const bookings = data?.bookings || [];

  const handleUpdateStatus = async (
    id: string,
    bookingStatus?: string,
    paymentStatus?: string,
  ) => {
    await updateStatusMutation.mutateAsync({
      id,
      data: {
        bookingStatus,
        paymentStatus,
      },
    });
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <div className="text-[11px] font-mono uppercase tracking-widest text-amber-500 font-bold mb-1">
          Guest Reservations & Manifests
        </div>
        <h1 className="font-serif text-3xl font-bold text-zinc-900 dark:text-white">
          Bookings Management
        </h1>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 pb-2">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSelectedStatus(s.id)}
            className={cn(
              "px-3.5 py-1.5 rounded-xl text-xs font-mono transition-all",
              selectedStatus === s.id
                ? "bg-amber-500 text-zinc-950 font-bold shadow-sm shadow-amber-500/20"
                : "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-amber-500",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Bookings Table */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-950/80 border-b border-zinc-200 dark:border-zinc-800 font-mono text-zinc-500 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Reference & Traveler</th>
                <th className="py-3.5 px-4">Expedition</th>
                <th className="py-3.5 px-4">Dates & Size</th>
                <th className="py-3.5 px-4">Investment & Deposit</th>
                <th className="py-3.5 px-4">Booking Status</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-medium">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-500 font-mono">
                    No reservations matching current filter.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => {
                  const tour = typeof b.tourId === "object" ? (b.tourId as any) : null;

                  return (
                    <tr
                      key={b.id}
                      className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/40 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="font-mono font-bold text-amber-500">
                          {b.bookingReference}
                        </div>
                        <div className="font-bold text-zinc-900 dark:text-white mt-0.5">
                          {b.leadTraveler.fullName}
                        </div>
                        <div className="text-[11px] text-zinc-500 font-mono">
                          {b.leadTraveler.email}
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <span className="font-serif font-bold text-zinc-800 dark:text-zinc-200 line-clamp-1">
                          {tour?.title || "Himalayan Expedition"}
                        </span>
                      </td>

                      <td className="py-4 px-4 font-mono">
                        <div>
                          {b.startDate} &rarr; {b.endDate}
                        </div>
                        <div className="text-[11px] text-zinc-500 flex items-center gap-1 mt-0.5">
                          <Users className="h-3 w-3" />
                          <span>{b.travelersCount} Person(s)</span>
                        </div>
                      </td>

                      <td className="py-4 px-4 font-mono">
                        <div className="font-bold text-zinc-900 dark:text-white">
                          ${b.totalAmountUsd?.toLocaleString()} USD
                        </div>
                        <div className="text-[11px] text-amber-600 dark:text-amber-400">
                          Deposit: ${b.depositAmountUsd?.toLocaleString()} USD
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <select
                          value={b.bookingStatus}
                          onChange={(e) => handleUpdateStatus(b.id, e.target.value)}
                          className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 font-mono text-[11px] font-bold uppercase"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>

                      <td className="py-4 px-4">
                        <select
                          value={b.paymentStatus}
                          onChange={(e) => handleUpdateStatus(b.id, undefined, e.target.value)}
                          className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 font-mono text-[11px] font-bold uppercase"
                        >
                          <option value="unpaid">Unpaid</option>
                          <option value="deposit_paid">Deposit Paid</option>
                          <option value="fully_paid">Fully Paid</option>
                          <option value="refunded">Refunded</option>
                        </select>
                      </td>

                      <td className="py-4 px-4 text-right">
                        <Link
                          href={`/bookings/${b.bookingReference}`}
                          target="_blank"
                          title="Open Live Dossier"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:border-amber-500 font-mono text-[11px]"
                        >
                          <span>Dossier</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function BookingsAdminPage() {
  return (
    <Suspense fallback={<div className="h-96 rounded-2xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />}>
      <BookingsAdminContent />
    </Suspense>
  );
}
