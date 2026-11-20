import React, { useState } from "react";
import Link from "next/link";
import { Server, Copy, Check, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function TelemetryCliCard() {
  const [copied, setCopied] = useState(false);

  const copyCliCommand = () => {
    navigator.clipboard.writeText("pnpm admin:promote you@email.com --role=superadmin");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 rounded-xl p-6 space-y-4 shadow-xs">
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <Server className="h-4 w-4 text-purple-600 dark:text-purple-400" />
        <span>CLI Seeding &amp; Quick Guide</span>
      </h3>

      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
        Platform operators can also be promoted or demoted directly using the backend CLI tooling.
      </p>

      <div className="relative group p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-700 dark:text-slate-300 space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-purple-600 dark:text-purple-400"># Promote to Superadmin:</span>
          <button
            type="button"
            onClick={copyCliCommand}
            className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
            title="Copy command"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
        <div className="text-slate-800 dark:text-slate-200 select-all overflow-x-auto">
          pnpm admin:promote you@email.com --role=superadmin
        </div>
      </div>

      <div className="pt-2">
        <Link href="/superadmin/users" className="block">
          <Button
            variant="outline"
            className="w-full text-xs border-purple-500/30 hover:bg-purple-500/10 text-purple-700 dark:text-purple-300 justify-between"
          >
            <span>Manage User Privileges</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
