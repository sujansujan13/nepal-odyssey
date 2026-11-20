import React from "react";
import { Users, Activity, Server, Cpu } from "lucide-react";
import type { AdminSystemStatsResponse } from "@/lib/api/admin/admin.api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface AdminStatsGridProps {
  stats?: AdminSystemStatsResponse;
}

export function AdminStatsGrid({ stats }: AdminStatsGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Users */}
      <Card className="bg-white/80 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800">
        <CardHeader className="pb-2">
          <CardDescription className="text-xs flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            Total Accounts
            <Users className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          </CardDescription>
          <CardTitle className="text-2xl text-zinc-900 dark:text-white font-mono">
            {stats?.users.total ?? "..."}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-500">
            {stats?.users.unverified ?? 0} unverified email accounts
          </p>
        </CardContent>
      </Card>

      {/* Active Users */}
      <Card className="bg-white/80 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800">
        <CardHeader className="pb-2">
          <CardDescription className="text-xs flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            Active Accounts
            <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </CardDescription>
          <CardTitle className="text-2xl text-zinc-900 dark:text-white font-mono">
            {stats?.users.active ?? "..."}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400/80">
            {stats?.users.inactive ?? 0} deactivated
          </p>
        </CardContent>
      </Card>

      {/* Active Sessions */}
      <Card className="bg-white/80 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800">
        <CardHeader className="pb-2">
          <CardDescription className="text-xs flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            Active Sessions
            <Server className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardDescription>
          <CardTitle className="text-2xl text-zinc-900 dark:text-white font-mono">
            {stats?.sessions.active ?? "..."}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-500">Live authenticated tokens</p>
        </CardContent>
      </Card>

      {/* Server Memory */}
      <Card className="bg-white/80 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800">
        <CardHeader className="pb-2">
          <CardDescription className="text-xs flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            Backend Process
            <Cpu className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </CardDescription>
          <CardTitle className="text-2xl text-zinc-900 dark:text-white font-mono">
            {stats?.system.nodeVersion ?? "..."}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-500 mt-1">
            Uptime: {stats?.system ? `${Math.floor(stats.system.uptimeSeconds / 60)}m` : "..."} • RSS: {stats?.system.memoryRssMB ?? 0}MB
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
