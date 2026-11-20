import React from "react";
import { Smartphone, Laptop, Tablet, Globe, Clock, Radio, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRelativeTime, parseDeviceType } from "@/lib/utils";
import type { Session } from "@starter/types";

interface SessionCardProps {
  session: Session;
  isRevoking: boolean;
  onRevoke: (sessionId: string) => void;
}

function getDeviceIcon(userAgent: string) {
  const { type } = parseDeviceType(userAgent);
  if (type === "mobile") return <Smartphone className="h-5 w-5 text-purple-400" />;
  if (type === "tablet") return <Tablet className="h-5 w-5 text-blue-400" />;
  return <Laptop className="h-5 w-5 text-emerald-400" />;
}

export function SessionCard({ session, isRevoking, onRevoke }: SessionCardProps) {
  const { name } = parseDeviceType(session.userAgent);

  return (
    <Card
      className={`transition-all ${
        session.isCurrent
          ? "border-emerald-500/50 bg-emerald-50/20 dark:bg-zinc-900/80 shadow-md shadow-emerald-500/5"
          : "hover:border-zinc-300 dark:hover:border-zinc-700"
      }`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 flex items-center justify-center shrink-0">
              {getDeviceIcon(session.userAgent)}
            </div>
            <div>
              <CardTitle className="text-base text-zinc-900 dark:text-white font-semibold">{name}</CardTitle>
              <CardDescription className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 mt-0.5">
                <Globe className="h-3 w-3 text-zinc-400 dark:text-zinc-500" />
                {session.ip}
              </CardDescription>
            </div>
          </div>

          {session.isCurrent ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 shrink-0">
              <Radio className="h-2.5 w-2.5 text-emerald-500 dark:text-emerald-400 animate-pulse" /> Current Device
            </span>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRevoke(session.id)}
              isLoading={isRevoking}
              className="text-xs text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-transparent hover:border-rose-200 dark:hover:border-rose-800/40 h-8 px-2.5"
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" /> Terminate
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="border-t border-zinc-200 dark:border-zinc-800/60 mt-3 pt-3 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-500">
        <div className="flex items-center gap-1.5">
          <Clock className="h-3 w-3 text-zinc-400 dark:text-zinc-500" />
          <span>Last active: {formatRelativeTime(session.lastActiveAt)}</span>
        </div>
        <div>
          <span>Signed in: {new Date(session.createdAt).toLocaleDateString()}</span>
        </div>
      </CardContent>
    </Card>
  );
}

