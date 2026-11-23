"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useDestinations, useDeleteDestination } from "@/hooks/queries/use-travel";
import { TextField, ConfirmDialog, toast } from "@/components/ui";
import { MapPin, Shield, Calendar, ExternalLink, Search, Plus, Edit3, Trash2 } from "lucide-react";

function DestinationsDashboardContent() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: destinations = [], isLoading } = useDestinations();
  const deleteDestinationMutation = useDeleteDestination();

  const filtered = destinations.filter(
    (d) =>
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.description.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const [destinationToDelete, setDestinationToDelete] = useState<{ id: string; name: string } | null>(null);

  const handleDelete = (id: string, name: string) => {
    setDestinationToDelete({ id, name });
  };

  const confirmDelete = async () => {
    if (!destinationToDelete) return;
    const { id, name } = destinationToDelete;
    try {
      await toast.promise(deleteDestinationMutation.mutateAsync(id), {
        loading: `Deleting "${name}"...`,
        success: `Destination "${name}" deleted.`,
        error: "Failed to delete destination.",
      });
      setDestinationToDelete(null);
    } catch {
      // toast handles notification
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-serif">
            Destinations
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Explore and manage Himalayan geographical regions, permits, and seasonal access.
          </p>
        </div>

        <Link
          href="/dashboard/destinations/create"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-xs hover:bg-amber-400 transition-colors shadow-xs"
        >
          <Plus className="h-4 w-4" />
          <span>Add Destination</span>
        </Link>
      </div>

      {/* Search Input */}
      <div className="max-w-md">
        <TextField
          placeholder="Search destinations by name or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
          clearable={Boolean(searchTerm)}
          onClear={() => setSearchTerm("")}
        />
      </div>

      {/* Destinations Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-12 text-center">
          <MapPin className="h-8 w-8 text-zinc-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
            No destinations found matching your criteria.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((d) => (
            <div
              key={d.id}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
            >
              <div>
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={d.heroImage}
                    alt={d.name}
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-zinc-950/70 backdrop-blur-md text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider">
                    Region
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="font-serif font-bold text-xl text-zinc-900 dark:text-white mb-2">
                    {d.name}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed mb-4">
                    {d.description}
                  </p>

                  <div className="space-y-2 text-[11px] font-mono border-t border-zinc-100 dark:border-zinc-800 pt-3 text-zinc-500">
                    <div className="flex items-center gap-1.5">
                      <Shield className="h-3.5 w-3.5 text-amber-500" />
                      <span>Permits: {d.permitsRequired.join(", ") || "Standard"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-amber-500" />
                      <span>Best: {d.bestSeasons.join(", ")}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 flex items-center justify-between">
                <span className="font-mono text-[10px] text-zinc-400">/{d.slug}</span>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/destinations/${d.slug}`}
                    target="_blank"
                    className="text-xs font-mono text-amber-600 dark:text-amber-400 font-bold hover:underline flex items-center gap-1"
                  >
                    <span>View</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                  <Link
                    href={`/dashboard/destinations/${d.id}/edit`}
                    title="Edit Destination"
                    className="p-1 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(d.id, d.name)}
                    title="Delete Destination"
                    className="p-1 text-zinc-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(destinationToDelete)}
        onClose={() => setDestinationToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Destination?"
        description={
          <span>
            Are you sure you want to delete{" "}
            <strong className="text-zinc-900 dark:text-zinc-100 font-semibold">
              &quot;{destinationToDelete?.name}&quot;
            </strong>
            ? This will remove the destination and may affect associated tours.
          </span>
        }
        confirmText="Delete Destination"
        variant="destructive"
        isLoading={deleteDestinationMutation.isPending}
      />
    </div>
  );
}

export default function DestinationsDashboardPage() {
  return (
    <Suspense fallback={<div className="h-96 rounded-2xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />}>
      <DestinationsDashboardContent />
    </Suspense>
  );
}
