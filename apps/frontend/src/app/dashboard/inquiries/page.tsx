"use client";

import React, { useState, Suspense } from "react";
import { useAdminInquiries, useUpdateInquiryStatus } from "@/hooks/queries/use-travel";
import { TextField } from "@/components/ui";
import { MailQuestion, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const INQUIRY_STATUSES = [
  { id: "all", label: "All Inquiries" },
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "converted", label: "Converted" },
  { id: "archived", label: "Archived" },
];

function InquiriesDashboardContent() {
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const filterParam = selectedStatus === "all" ? undefined : selectedStatus;

  const { data, isLoading } = useAdminInquiries({ status: filterParam, limit: 100 });
  const updateInquiryStatusMutation = useUpdateInquiryStatus();

  const inquiries = data?.inquiries || [];

  const filteredInquiries = inquiries.filter((inq) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    const nameMatch = inq.fullName.toLowerCase().includes(term);
    const emailMatch = inq.email.toLowerCase().includes(term);
    return nameMatch || emailMatch;
  });

  const handleStatusChange = async (id: string, status: string) => {
    await updateInquiryStatusMutation.mutateAsync({
      id,
      data: { status },
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-serif">
            Inquiries
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Review bespoke expedition inquiries, manage client lead status, and respond to custom requests.
          </p>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {INQUIRY_STATUSES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedStatus(s.id)}
              className={cn(
                "px-3.5 py-1.5 rounded-xl text-xs font-mono transition-all",
                selectedStatus === s.id
                  ? "bg-amber-500 text-zinc-950 font-bold shadow-xs shadow-amber-500/20"
                  : "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-amber-500",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="max-w-xs w-full">
          <TextField
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
            clearable={Boolean(searchTerm)}
            onClear={() => setSearchTerm("")}
          />
        </div>
      </div>

      {/* Inquiries Table */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-950/80 border-b border-zinc-200 dark:border-zinc-800 font-mono text-zinc-500 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Lead Contact</th>
                <th className="py-3.5 px-4">Style & Tier</th>
                <th className="py-3.5 px-4">Duration & Size</th>
                <th className="py-3.5 px-4">Window</th>
                <th className="py-3.5 px-4">Client Notes</th>
                <th className="py-3.5 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-medium">
              {filteredInquiries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500 font-mono">
                    No inquiries matching criteria.
                  </td>
                </tr>
              ) : (
                filteredInquiries.map((inq) => (
                  <tr
                    key={inq.id}
                    className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <div className="font-bold text-zinc-900 dark:text-white">
                        {inq.fullName}
                      </div>
                      <div className="text-[11px] text-zinc-500 font-mono">
                        {inq.email}
                      </div>
                      {inq.phone && (
                        <div className="text-[10px] text-zinc-400 font-mono">{inq.phone}</div>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <span className="capitalize font-bold text-zinc-800 dark:text-zinc-200 block">
                        {(inq.activityType || "Custom").replace("_", " ")}
                      </span>
                      <span className="text-[11px] font-mono text-amber-500 uppercase">
                        {inq.budgetTier || "Comfort"} Tier
                      </span>
                    </td>

                    <td className="py-4 px-4 font-mono">
                      <div>{inq.travelersCount || 2} Traveler(s)</div>
                      <div className="text-[11px] text-zinc-500">
                        {inq.durationDays || 14} Days
                      </div>
                    </td>

                    <td className="py-4 px-4 font-mono text-zinc-700 dark:text-zinc-300">
                      {inq.estimatedDates || "Flexible"}
                    </td>

                    <td className="py-4 px-4 max-w-xs">
                      {inq.message ? (
                        <p className="text-zinc-600 dark:text-zinc-400 text-[11px] line-clamp-2 leading-relaxed">
                          {inq.message}
                        </p>
                      ) : (
                        <span className="text-zinc-400 italic">None</span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right">
                      <select
                        value={inq.status}
                        onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                        className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 font-mono text-[11px] font-bold uppercase"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="converted">Converted</option>
                        <option value="archived">Archived</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function InquiriesDashboardPage() {
  return (
    <Suspense fallback={<div className="h-96 rounded-2xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />}>
      <InquiriesDashboardContent />
    </Suspense>
  );
}
