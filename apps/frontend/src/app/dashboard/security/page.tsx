"use client";

import React, { useState } from "react";
import { RefreshCw, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { getOAuthUrl } from "@/lib/api/auth/oauth.api";
import { getErrorMessage } from "@/lib/api/client";
import {
  OAuthProviderCard,
  type OAuthProviderType,
} from "./_components/oauth-provider-card";
import {
  useConnectedAccountsQuery,
  useUnlinkOAuthMutation,
} from "@/hooks/queries/use-oauth";

const PROVIDERS: OAuthProviderType[] = ["google", "github"];

/**
 * Security & Connected Accounts Center
 * Powered by TanStack Query for caching and automatic cache invalidation.
 */
export default function SecurityCenterPage() {
  const [alert, setAlert] = useState<{ type: "success" | "error" | "warning"; message: string } | null>(null);

  // TanStack Query & Mutation
  const {
    data: accounts = [],
    isLoading,
    isFetching,
    refetch,
    error: queryError,
  } = useConnectedAccountsQuery();

  const unlinkMutation = useUnlinkOAuthMutation();

  const handleConnect = (provider: OAuthProviderType) => {
    window.location.href = getOAuthUrl(provider);
  };

  const handleUnlink = async (provider: OAuthProviderType) => {
    setAlert(null);
    try {
      await unlinkMutation.mutateAsync(provider);
      setAlert({
        type: "success",
        message: `${provider === "google" ? "Google" : "GitHub"} account disconnected successfully.`,
      });
    } catch (err) {
      setAlert({
        type: "error",
        message: getErrorMessage(err, `Failed to unlink ${provider} account.`),
      });
    }
  };

  const activeAlert = alert || (queryError ? {
    type: "error" as const,
    message: getErrorMessage(queryError, "Failed to load connected accounts."),
  } : null);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-white/80 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 shadow-sm backdrop-blur-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white flex items-center gap-2 font-serif">
            Connected Accounts & Security
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Manage third-party Single Sign-On providers linked to your identity.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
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
        </div>
      </div>

      {activeAlert && <Alert variant={activeAlert.type}>{activeAlert.message}</Alert>}

      {/* Provider Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {PROVIDERS.map((provider) => {
          const account = accounts.find((a) => a.provider === provider);
          return (
            <OAuthProviderCard
              key={provider}
              provider={provider}
              account={account}
              isConnected={Boolean(account)}
              isUnlinking={
                unlinkMutation.isPending &&
                unlinkMutation.variables === provider
              }
              onConnect={handleConnect}
              onUnlink={handleUnlink}
            />
          );
        })}
      </div>

      {/* Account Lockout Advisory */}
      <Card className="bg-zinc-50/80 dark:bg-zinc-900/30 border-zinc-200 dark:border-zinc-800/80">
        <CardContent className="p-4 sm:p-5 flex items-start gap-3.5">
          <div className="h-9 w-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div className="space-y-1 text-xs">
            <h4 className="font-semibold text-zinc-900 dark:text-zinc-200">Account Lockout Protection</h4>
            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
              If an OAuth provider is your sole authentication method, the server will strictly block disconnecting it unless you have set a password or linked an alternate provider.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
