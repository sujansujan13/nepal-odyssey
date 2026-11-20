import React from "react";
import { CheckCircle2, Unlink, Link as LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { OAuthAccount } from "@starter/types";

export type OAuthProviderType = "google" | "github";

interface OAuthProviderCardProps {
  provider: OAuthProviderType;
  account?: OAuthAccount;
  isConnected: boolean;
  isUnlinking: boolean;
  onConnect: (provider: OAuthProviderType) => void;
  onUnlink: (provider: OAuthProviderType) => void;
}

const PROVIDER_METADATA: Record<
  OAuthProviderType,
  {
    name: string;
    description: string;
    icon: React.ReactNode;
  }
> = {
  google: {
    name: "Google Account",
    description: "Sign in seamlessly with your Google credentials",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24">
        <path
          fill="#EA4335"
          d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.2 9 5 12 5z"
        />
        <path
          fill="#4285F4"
          d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
        />
        <path
          fill="#FBBC05"
          d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.8s.2-2.1.4-2.8L1.9 6.3C.7 8.7 0 10.3 0 12s.7 3.3 1.9 5.7l3.7-2.9z"
        />
        <path
          fill="#34A853"
          d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.2-6.4-5.2L1.9 16c1.8 3.7 5.6 7 10.1 7z"
        />
      </svg>
    ),
  },
  github: {
    name: "GitHub Account",
    description: "Sign in and sync with your developer identity",
    icon: (
      <svg className="h-5 w-5 fill-current text-zinc-900 dark:text-white" viewBox="0 0 24 24">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
        />
      </svg>
    ),
  },
};

export function OAuthProviderCard({
  provider,
  account,
  isConnected,
  isUnlinking,
  onConnect,
  onUnlink,
}: OAuthProviderCardProps) {
  const meta = PROVIDER_METADATA[provider];

  return (
    <Card className={`transition-all ${isConnected ? "border-emerald-500/30 dark:border-zinc-700/80" : ""}`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 flex items-center justify-center shrink-0">
              {meta.icon}
            </div>
            <div>
              <CardTitle className="text-base text-zinc-900 dark:text-white">{meta.name}</CardTitle>
              <CardDescription className="text-xs text-zinc-500 dark:text-zinc-400">{meta.description}</CardDescription>
            </div>
          </div>

          {isConnected ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3 w-3" /> Connected
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
              Not Linked
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {isConnected && account ? (
          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <span className="text-zinc-500 dark:text-zinc-500 block text-[11px]">Linked Email:</span>
              <span className="text-zinc-800 dark:text-zinc-200 font-mono">{account.email}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onUnlink(provider)}
              isLoading={isUnlinking}
              className="w-full text-xs text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 border-zinc-300 dark:border-zinc-800 hover:border-rose-300 dark:hover:border-rose-800/40"
            >
              <Unlink className="h-3.5 w-3.5 mr-1.5" /> Disconnect {provider === "google" ? "Google" : "GitHub"}
            </Button>
          </div>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onConnect(provider)}
            className="w-full text-xs"
          >
            <LinkIcon className="h-3.5 w-3.5 mr-1.5" /> Connect {meta.name}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

