"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Smartphone, KeyRound, User as UserIcon, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { ProfileBanner } from "./_components/profile-banner";

export default function DashboardOverviewPage() {
  const { user, refreshUser } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 rounded-2xl bg-zinc-100 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="h-72 rounded-2xl bg-zinc-100/80 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80" />
          <div className="h-72 rounded-2xl bg-zinc-100/80 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80" />
          <div className="h-72 rounded-2xl bg-zinc-100/80 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80" />
        </div>
      </div>
    );
  }

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setFeedbackMessage(null);
    try {
      await refreshUser();
      setFeedbackMessage("Account profile synchronized.");
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Profile Banner */}
      <ProfileBanner
        user={user}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
      />

      {feedbackMessage && <Alert variant="success">{feedbackMessage}</Alert>}

      {/* Grid: Details & Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Account Details Card */}
        <Card className="md:col-span-1">
          <CardHeader>
            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-1">
              <UserIcon className="h-4 w-4" />
            </div>
            <CardTitle className="text-lg">Account Details</CardTitle>
            <CardDescription>Your system credentials and identity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5 text-xs">
            <div>
              <span className="text-zinc-500 dark:text-zinc-500 block mb-0.5">Account ID:</span>
              <span className="font-mono text-zinc-700 dark:text-zinc-300 break-all bg-zinc-100 dark:bg-zinc-950 px-2 py-1 rounded border border-zinc-200 dark:border-zinc-800/80 block">
                {user.id}
              </span>
            </div>
            <div>
              <span className="text-zinc-500 dark:text-zinc-500 block mb-0.5">Primary Email:</span>
              <span className="text-zinc-800 dark:text-zinc-200 font-medium">{user.email}</span>
            </div>
            <div>
              <span className="text-zinc-500 dark:text-zinc-500 block mb-0.5">Verification Status:</span>
              <span className={user.isEmailVerified ? "text-emerald-600 dark:text-emerald-400 font-medium" : "text-amber-600 dark:text-amber-400 font-medium"}>
                {user.isEmailVerified ? "Confirmed & Active" : "Pending Email Confirmation"}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Active Sessions Link Card */}
        <Card className="md:col-span-1 flex flex-col justify-between">
          <CardHeader>
            <div className="h-9 w-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 mb-1">
              <Smartphone className="h-4 w-4" />
            </div>
            <CardTitle className="text-lg">Active Sessions</CardTitle>
            <CardDescription>Manage devices currently logged into your account</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Inspect active browser logins, track IP locations, and remotely revoke suspicious sessions.
            </p>
            <Link href="/dashboard/sessions" className="block pt-2">
              <Button variant="secondary" size="sm" className="w-full text-xs justify-between">
                Manage Devices <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Connected Accounts Link Card */}
        <Card className="md:col-span-1 flex flex-col justify-between">
          <CardHeader>
            <div className="h-9 w-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-1">
              <KeyRound className="h-4 w-4" />
            </div>
            <CardTitle className="text-lg">Connected Accounts</CardTitle>
            <CardDescription>Google and GitHub OAuth integrations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Link or unlink third-party OAuth providers with built-in account lockout safeguards.
            </p>
            <Link href="/dashboard/security" className="block pt-2">
              <Button variant="secondary" size="sm" className="w-full text-xs justify-between">
                Security Center <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
