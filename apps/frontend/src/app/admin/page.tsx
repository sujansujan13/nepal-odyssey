"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import {
  useTours,
  useAdminBookings,
  useAdminInquiries,
  useBlogs,
} from "@/hooks/queries/use-travel";
import {
  Compass,
  CalendarCheck2,
  MailQuestion,
  BookOpenText,
  DollarSign,
  TrendingUp,
  ArrowRight,
  Plus,
  ShieldCheck,
  Clock,
} from "lucide-react";

function AdminOverviewContent() {
  const { data: toursData } = useTours({ limit: 100 });
  const { data: bookingsData } = useAdminBookings({ limit: 100 });
  const { data: inquiriesData } = useAdminInquiries({ limit: 100 });
  const { data: blogsData } = useBlogs({ limit: 100 });

  const tours = toursData?.tours || [];
  const bookings = bookingsData?.bookings || [];
  const inquiries = inquiriesData?.inquiries || [];
  const blogs = blogsData?.blogs || [];

  const publishedToursCount = tours.filter((t) => t.isPublished).length;
  const totalRevenue = bookings.reduce((acc, b) => acc + (b.totalAmountUsd || 0), 0);
  const totalDeposits = bookings.reduce((acc, b) => acc + (b.depositAmountUsd || 0), 0);
  const openInquiriesCount = inquiries.filter((i) => i.status === "new").length;

  return (
    <div className="space-y-10">
      {/* Top Welcome & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-amber-500 font-bold mb-1">
            Operations & Logistics Center
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-white">
            Expedition Command
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/tours"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-xs hover:bg-amber-400 transition-colors shadow-md shadow-amber-500/20"
          >
            <Plus className="h-4 w-4" />
            <span>Create Tour</span>
          </Link>
          <Link
            href="/admin/blogs"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold hover:border-amber-500 transition-colors"
          >
            <BookOpenText className="h-4 w-4 text-amber-500" />
            <span>New Article</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 mb-3">
            <span className="text-xs font-mono uppercase font-semibold">Active Expeditions</span>
            <Compass className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-serif text-zinc-900 dark:text-white">
            {publishedToursCount}
          </div>
          <div className="text-[11px] font-mono text-zinc-500 mt-1">
            {tours.length} total curated itineraries
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 mb-3">
            <span className="text-xs font-mono uppercase font-semibold">Total Reservations</span>
            <CalendarCheck2 className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-serif text-zinc-900 dark:text-white">
            {bookings.length}
          </div>
          <div className="text-[11px] font-mono text-emerald-500 font-semibold mt-1">
            Active expedition manifests
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 mb-3">
            <span className="text-xs font-mono uppercase font-semibold">Gross Booking Value</span>
            <DollarSign className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-serif text-zinc-900 dark:text-white">
            ${totalRevenue.toLocaleString()}
          </div>
          <div className="text-[11px] font-mono text-zinc-500 mt-1">
            Deposits locked: ${totalDeposits.toLocaleString()}
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 mb-3">
            <span className="text-xs font-mono uppercase font-semibold">New Custom Inquiries</span>
            <MailQuestion className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-serif text-zinc-900 dark:text-white">
            {openInquiriesCount}
          </div>
          <div className="text-[11px] font-mono text-amber-600 dark:text-amber-400 font-semibold mt-1">
            Awaiting custom proposal
          </div>
        </div>
      </div>

      {/* Two Column Layout: Recent Bookings & Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Bookings Panel */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-zinc-100 dark:border-zinc-800">
            <div>
              <h2 className="font-serif font-bold text-lg text-zinc-900 dark:text-white">
                Recent Reservations
              </h2>
              <span className="text-xs text-zinc-500">Live booking feed</span>
            </div>
            <Link
              href="/admin/bookings"
              className="text-xs font-mono text-amber-600 dark:text-amber-400 font-semibold hover:underline flex items-center gap-1"
            >
              <span>Manage All</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {bookings.length === 0 ? (
            <div className="text-center py-10 text-xs font-mono text-zinc-500">
              No reservations logged yet.
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.slice(0, 5).map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-800 text-xs"
                >
                  <div>
                    <div className="font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                      <span>{b.leadTraveler.fullName}</span>
                      <span className="font-mono text-[10px] text-amber-500">
                        ({b.bookingReference})
                      </span>
                    </div>
                    <div className="text-zinc-500 text-[11px] mt-0.5">
                      {b.travelersCount} Travelers • ${b.totalAmountUsd?.toLocaleString()} USD
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md font-mono text-[10px] uppercase font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20">
                      {b.bookingStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Inquiries Panel */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-zinc-100 dark:border-zinc-800">
            <div>
              <h2 className="font-serif font-bold text-lg text-zinc-900 dark:text-white">
                Bespoke Inquiries
              </h2>
              <span className="text-xs text-zinc-500">High-value custom travel leads</span>
            </div>
            <Link
              href="/admin/inquiries"
              className="text-xs font-mono text-amber-600 dark:text-amber-400 font-semibold hover:underline flex items-center gap-1"
            >
              <span>View Pipeline</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {inquiries.length === 0 ? (
            <div className="text-center py-10 text-xs font-mono text-zinc-500">
              No bespoke inquiries received yet.
            </div>
          ) : (
            <div className="space-y-3">
              {inquiries.slice(0, 5).map((inq) => (
                <div
                  key={inq.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-800 text-xs"
                >
                  <div>
                    <div className="font-bold text-zinc-900 dark:text-white">
                      {inq.fullName}
                    </div>
                    <div className="text-zinc-500 text-[11px] capitalize mt-0.5">
                      {(inq.activityType || "custom").replace("_", " ")} • {inq.budgetTier || "comfort"} tier • {inq.durationDays || 14} days
                    </div>
                  </div>

                  <span className="px-2 py-0.5 rounded-md font-mono text-[10px] uppercase font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                    {inq.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-8 animate-pulse">
          <div className="h-16 w-1/3 bg-zinc-200 dark:bg-zinc-800 rounded-2xl" />
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 bg-zinc-200 dark:bg-zinc-800 rounded-2xl" />
            ))}
          </div>
        </div>
      }
    >
      <AdminOverviewContent />
    </Suspense>
  );
}
