"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, RefreshCw, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { getErrorMessage } from "@/lib/api/client";
import {
  useSessionsQuery,
  useRevokeSessionMutation,
  useTerminateAllSessionsMutation,
} from "@/hooks/queries/use-sessions";
import { SessionCard } from "./_components/session-card";
import { SessionsSkeleton } from "./_components/sessions-skeleton";

/**
 * Active Device Sessions Manager
 * Powered by TanStack Query for declarative caching and automatic cache invalidation.
 */
export default function SessionsManagerPage() {
  const router = useRouter();
  const { logout } = useAuth();

  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // TanStack Query & Mutations
  const {
    data: sessions = [],
    isLoading,
    isFetching,
    refetch,
    error: queryError,
  } = useSessionsQuery();

  const revokeMutation = useRevokeSessionMutation();
  const terminateAllMutation = useTerminateAllSessionsMutation();

  const handleRevokeSession = async (sessionId: string) => {
    setAlert(null);
    try {
      await revokeMutation.mutateAsync(sessionId);
      setAlert({
        type: "success",
        message: "Session terminated successfully.",
      });
    } catch (err) {
      setAlert({
        type: "error",
        message: getErrorMessage(err, "Failed to terminate session."),
      });
    }
  };

  const handleLogoutAll = async () => {
    setAlert(null);
    try {
      await terminateAllMutation.mutateAsync();
      await logout();
      router.replace("/login");
      router.refresh();
    } catch (err) {
      setAlert({
        type: "error",
        message: getErrorMessage(err, "Failed to terminate all sessions."),
      });
    }
  };

  const activeAlert = alert || (queryError ? {
    type: "error" as const,
    message: getErrorMessage(queryError, "Failed to load active sessions."),
  } : null);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header and Global Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-white/80 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 shadow-sm backdrop-blur-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white flex items-center gap-2 font-serif">
            Active Device Sessions
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Devices that currently have active refresh tokens and access to your account.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setAlert(null);
              refetch();
            }}
            isLoading={isFetching && !isLoading}
            className="text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Refresh
          </Button>

          <Button
            variant="danger"
            size="sm"
            onClick={handleLogoutAll}
            isLoading={terminateAllMutation.isPending}
            className="text-xs"
          >
            <LogOut className="h-3.5 w-3.5 mr-1.5" /> Terminate All Devices
          </Button>
        </div>
      </div>

      {activeAlert && <Alert variant={activeAlert.type}>{activeAlert.message}</Alert>}

      {/* Loading Skeleton */}
      {isLoading ? (
        <SessionsSkeleton />
      ) : sessions.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent className="space-y-3">
            <ShieldAlert className="h-8 w-8 text-zinc-400 dark:text-zinc-500 mx-auto" />
            <p className="text-sm text-zinc-600 dark:text-zinc-400">No active sessions found.</p>
          </CardContent>
        </Card>
      ) : (
        /* Sessions List */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              isRevoking={
                revokeMutation.isPending &&
                revokeMutation.variables === session.id
              }
              onRevoke={handleRevokeSession}
            />
          ))}
        </div>
      )}
    </div>
  );
}
