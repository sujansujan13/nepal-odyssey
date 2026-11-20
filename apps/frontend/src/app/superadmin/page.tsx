"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import { usePlatformTelemetry } from "@/hooks/queries/use-superadmin";
import { Button } from "@/components/ui/button";
import { TelemetryMetricsGrid } from "./_components/telemetry-metrics-grid";
import { TelemetrySystemCard } from "./_components/telemetry-system-card";
import { TelemetryCliCard } from "./_components/telemetry-cli-card";

export default function SuperadminOverviewPage() {
  const { data: telemetry, isLoading, error, refetch, isFetching } = usePlatformTelemetry();

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Page Heading & Live Poll Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            <span>Platform Telemetry</span>
            <span className="text-xs font-mono font-medium bg-purple-500/10 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-500/30 dark:border-purple-800 px-2.5 py-0.5 rounded-full">
              LIVE
            </span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Real-time infrastructure health, memory distribution, and role aggregates.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isFetching ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>

          <Link href="/superadmin/users">
            <Button size="sm" className="bg-purple-600 hover:bg-purple-500 text-white text-xs">
              <span>Open User Directory</span>
              <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 bg-white dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800"
            />
          ))}
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-300 text-sm">
          Failed to load live telemetry from the backend. Ensure you are signed in with superadmin privileges.
        </div>
      ) : (
        <>
          {/* Top Metric Cards */}
          <TelemetryMetricsGrid telemetry={telemetry} />

          {/* Diagnostic Details Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <TelemetrySystemCard system={telemetry?.system} />
            <TelemetryCliCard />
          </div>
        </>
      )}
    </div>
  );
}
