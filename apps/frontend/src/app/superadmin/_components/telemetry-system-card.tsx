import React from "react";
import { Cpu } from "lucide-react";
import type { PlatformTelemetryData } from "@starter/types";

interface TelemetrySystemCardProps {
  system?: PlatformTelemetryData["system"];
}

export function TelemetrySystemCard({ system }: TelemetrySystemCardProps) {
  const heapUsed = system?.memoryHeapUsedMB ?? 0;
  const heapTotal = system?.memoryHeapTotalMB ?? 100;
  const heapPercent = Math.min(100, Math.round(((heapUsed || 1) / (heapTotal || 100)) * 100));

  return (
    <div className="lg:col-span-2 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 rounded-xl p-6 space-y-6 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Cpu className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          <span>Memory Distribution &amp; Compute</span>
        </h3>
        <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
          RSS: {system?.memoryRssMB ?? 0} MB
        </span>
      </div>

      <div className="space-y-4">
        {/* Heap Memory Bar */}
        <div>
          <div className="flex justify-between text-xs font-mono text-slate-500 dark:text-slate-400 mb-1.5">
            <span>V8 Heap Allocation</span>
            <span>
              {system?.memoryHeapUsedMB ?? 0} MB / {system?.memoryHeapTotalMB ?? 0} MB
            </span>
          </div>
          <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${heapPercent}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800/60">
            <div className="text-[11px] text-slate-500 uppercase tracking-wider font-mono">
              Runtime
            </div>
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
              {system?.nodeVersion ?? "Node.js"}
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800/60">
            <div className="text-[11px] text-slate-500 uppercase tracking-wider font-mono">
              Host Platform
            </div>
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
              {system?.platform ?? "Linux"}
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800/60">
            <div className="text-[11px] text-slate-500 uppercase tracking-wider font-mono">
              Database
            </div>
            <div className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 mt-0.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              MongoDB Active
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
