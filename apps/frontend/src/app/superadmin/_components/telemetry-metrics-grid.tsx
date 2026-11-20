import React from "react";
import { Users, ShieldAlert, Radio, Clock } from "lucide-react";
import type { PlatformTelemetryData } from "@starter/types";

interface TelemetryMetricsGridProps {
  telemetry?: PlatformTelemetryData;
}

export function TelemetryMetricsGrid({ telemetry }: TelemetryMetricsGridProps) {
  const formatUptime = (totalSeconds?: number) => {
    if (!totalSeconds) return "0s";
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m ${totalSeconds % 60}s`;
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Users */}
      <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 relative overflow-hidden group hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-xs">
        <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3">
          <span className="text-xs font-medium uppercase tracking-wider">Total Accounts</span>
          <Users className="h-4 w-4 text-slate-400" />
        </div>
        <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
          {telemetry?.users.total.toLocaleString()}
        </div>
        <div className="text-xs text-slate-500 mt-2 flex items-center gap-2">
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
            {telemetry?.users.active} active
          </span>
          <span>•</span>
          <span className="text-slate-500 dark:text-slate-400">
            {telemetry?.users.inactive} inactive
          </span>
        </div>
      </div>

      {/* Superadmins & Admins */}
      <div className="bg-white dark:bg-slate-900/60 border border-purple-500/30 dark:border-purple-900/40 rounded-xl p-5 relative overflow-hidden group hover:border-purple-500/50 dark:hover:border-purple-800/60 transition-colors shadow-xs">
        <div className="flex items-center justify-between text-purple-700 dark:text-purple-300 mb-3">
          <span className="text-xs font-medium uppercase tracking-wider">Platform Operators</span>
          <ShieldAlert className="h-4 w-4 text-purple-600 dark:text-purple-400" />
        </div>
        <div className="text-3xl font-extrabold text-purple-700 dark:text-purple-200 font-mono">
          {telemetry?.users.superadmins}
        </div>
        <div className="text-xs text-purple-600 dark:text-purple-400/80 mt-2 flex items-center gap-2">
          <span>Superadmins</span>
          <span>•</span>
          <span className="text-slate-600 dark:text-slate-300">
            {telemetry?.users.admins} Staff Admins
          </span>
        </div>
      </div>

      {/* Active Sessions */}
      <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 relative overflow-hidden group hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-xs">
        <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3">
          <span className="text-xs font-medium uppercase tracking-wider">Active Device Sessions</span>
          <Radio className="h-4 w-4 text-emerald-600 dark:text-emerald-400 animate-pulse" />
        </div>
        <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
          {telemetry?.sessions.active.toLocaleString()}
        </div>
        <div className="text-xs text-slate-500 mt-2">
          Unrevoked cryptographic session tokens
        </div>
      </div>

      {/* System Uptime */}
      <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 relative overflow-hidden group hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-xs">
        <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3">
          <span className="text-xs font-medium uppercase tracking-wider">Engine Uptime</span>
          <Clock className="h-4 w-4 text-slate-400" />
        </div>
        <div className="text-2xl font-bold text-slate-800 dark:text-slate-200 font-mono truncate">
          {formatUptime(telemetry?.system.uptimeSeconds)}
        </div>
        <div className="text-xs text-slate-500 mt-2">
          Node.js process lifetime
        </div>
      </div>
    </div>
  );
}
