"use client";

import React from "react";
import { Activity, Database, RefreshCw } from "lucide-react";
import { useSystemHealthQuery } from "@/hooks/queries/use-health";
import { cn } from "@/lib/utils";

function formatUptime(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}

export function SystemStatusPill({ className }: { className?: string }) {
  const {
    data: health,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useSystemHealthQuery();

  // Derive status from TanStack Query state
  const state: "loading" | "online" | "degraded" | "offline" = isLoading
    ? "loading"
    : isError || !health
      ? "offline"
      : health.status === "ok" && health.database === "connected"
        ? "online"
        : "degraded";

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-mono border transition-all",
        state === "online" && "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300",
        state === "degraded" && "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300",
        state === "offline" && "bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300",
        state === "loading" && "bg-zinc-100 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700/60 text-zinc-600 dark:text-zinc-400",
        className,
      )}
      title={
        health
          ? `Server Uptime: ${formatUptime(health.uptimeSeconds)} • Timestamp: ${health.timestamp}`
          : "Server Unreachable"
      }
    >
      {/* Status Dot */}
      <span className="relative flex h-2 w-2 shrink-0">
        {state === "online" && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 dark:bg-emerald-400 opacity-75" />
        )}
        <span
          className={cn(
            "relative inline-flex rounded-full h-2 w-2",
            state === "online" && "bg-emerald-500 dark:bg-emerald-400",
            state === "degraded" && "bg-amber-500 dark:bg-amber-400",
            state === "offline" && "bg-rose-500 dark:bg-rose-400",
            state === "loading" && "bg-zinc-400 dark:bg-zinc-400",
          )}
        />
      </span>

      {/* Label */}
      <span className="hidden sm:inline font-medium">
        {state === "online" && "API Online"}
        {state === "degraded" && "DB Degraded"}
        {state === "offline" && "API Offline"}
        {state === "loading" && "Checking API..."}
      </span>

      {/* Database & Uptime Info (Desktop Only) */}
      {health && state === "online" && (
        <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400/80 border-l border-emerald-500/20 pl-2">
          <Database className="h-3 w-3" />
          <span>DB</span>
          <span className="text-zinc-400 dark:text-zinc-500">•</span>
          <Activity className="h-3 w-3" />
          <span>{formatUptime(health.uptimeSeconds)}</span>
        </span>
      )}

      {/* Manual Refresh Trigger */}
      <button
        type="button"
        onClick={() => refetch()}
        disabled={isFetching}
        aria-label="Refresh server health status"
        className="text-zinc-400 hover:text-zinc-700 dark:hover:text-white transition-colors ml-0.5 focus:outline-none"
      >
        <RefreshCw className={cn("h-3 w-3", isFetching && "animate-spin text-emerald-500 dark:text-emerald-400")} />
      </button>
    </div>
  );
}
