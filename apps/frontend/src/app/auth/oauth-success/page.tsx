"use client";

import React, { useEffect, useState, Suspense, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, AlertTriangle, Loader2, ArrowRight, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useAuth } from "@/hooks/use-auth";
import { getErrorMessage } from "@/lib/api/client";

function OAuthSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginWithToken } = useAuth();

  const token = searchParams.get("token");
  const [status, setStatus] = useState<"processing" | "success" | "error">(
    token ? "processing" : "error",
  );
  const [errorMessage, setErrorMessage] = useState<string>(
    token ? "" : "No authentication token was returned by the authorization server.",
  );

  // Guard to ensure token processing only runs once across React mounts
  const processedRef = useRef(false);

  useEffect(() => {
    // If no token exists, the initial state already reflects the error
    if (!token || processedRef.current) return;
    processedRef.current = true;

    const authenticateOAuthSession = async () => {
      try {
        await loginWithToken(token);
        setStatus("success");
        router.replace("/dashboard");
        router.refresh();
      } catch (err) {
        setStatus("error");
        setErrorMessage(getErrorMessage(err, "Failed to authenticate OAuth session."));
      }
    };

    authenticateOAuthSession();
  }, [token, loginWithToken, router]);

  // 1. PROCESSING / VERIFYING STATE
  if (status === "processing") {
    return (
      <Card className="text-center py-8 animate-in fade-in">
        <CardContent className="space-y-4">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>

          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-emerald-400 uppercase tracking-wider mb-2">
              <ShieldCheck className="h-3 w-3" />
              OAuth 2.0 Protocol
            </div>
            <CardTitle>Authorizing Secure Session</CardTitle>
            <CardDescription>
              Validating third-party credentials and establishing your encrypted session...
            </CardDescription>
          </div>
        </CardContent>
      </Card>
    );
  }

  // 2. SUCCESS STATE
  if (status === "success") {
    return (
      <Card className="text-center py-6 animate-in fade-in duration-300">
        <CardHeader>
          <div className="mx-auto h-12 w-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-2">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <CardTitle>Authenticated!</CardTitle>
          <CardDescription>
            Your session has been verified. Redirecting you to your dashboard...
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/dashboard" className="w-full block">
            <Button variant="primary" className="w-full">
              Go to Dashboard <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  // 3. ERROR STATE
  return (
    <Card className="text-center animate-in fade-in duration-200">
      <CardHeader>
        <div className="mx-auto h-12 w-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mb-2">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <CardTitle>OAuth Authentication Failed</CardTitle>
        <CardDescription>
          We were unable to complete the third-party sign-in process.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {errorMessage && <Alert variant="error">{errorMessage}</Alert>}

        <Link href="/login" className="w-full block">
          <Button variant="outline" className="w-full">
            Return to Sign In
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

export default function OAuthSuccessPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Suspense
          fallback={
            <Card className="text-center py-8">
              <CardContent className="space-y-4">
                <Loader2 className="h-8 w-8 text-emerald-400 animate-spin mx-auto" />
                <p className="text-sm text-zinc-400">Loading session...</p>
              </CardContent>
            </Card>
          }
        >
          <OAuthSuccessContent />
        </Suspense>
      </div>
    </div>
  );
}

