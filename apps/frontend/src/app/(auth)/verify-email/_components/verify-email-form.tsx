"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, AlertTriangle, Loader2, ArrowRight, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { verifyEmail, resendVerification } from "@/lib/api/auth/auth.api";
import { getErrorMessage } from "@/lib/api/client";
import { AuthStatusCard } from "../../_components/auth-status-card";
import { AuthFooterLink } from "../../_components/auth-footer-link";

export function VerifyEmailForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error",
  );
  const [errorMessage, setErrorMessage] = useState<string>(
    token ? "" : "No verification token provided.",
  );

  // Resend state for expired/invalid token fallback
  const [resendEmail, setResendEmail] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [resendStatus, setResendStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const hasRequestedRef = useRef(false);

  useEffect(() => {
    if (!token || hasRequestedRef.current) return;
    hasRequestedRef.current = true;

    verifyEmail(token)
      .then(() => {
        setStatus("success");
      })
      .catch((err) => {
        setStatus("error");
        setErrorMessage(
          getErrorMessage(
            err,
            "Invalid or expired verification link. If you already verified, you can sign in directly.",
          ),
        );
      });
  }, [token]);

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resendEmail) return;

    setIsResending(true);
    setResendStatus(null);
    try {
      const res = await resendVerification(resendEmail.trim());
      setResendStatus({
        type: "success",
        message: res.message || "If an account exists, a new link has been sent.",
      });
    } catch (err) {
      setResendStatus({
        type: "error",
        message: getErrorMessage(err, "Failed to send verification email."),
      });
    } finally {
      setIsResending(false);
    }
  };

  // 1. Loading State
  if (status === "loading") {
    return (
      <Card className="text-center py-8">
        <CardContent className="space-y-4">
          <Loader2 className="h-10 w-10 text-emerald-400 animate-spin mx-auto" />
          <CardTitle>Verifying Your Email</CardTitle>
          <CardDescription>
            Please wait while we validate your security token...
          </CardDescription>
        </CardContent>
      </Card>
    );
  }

  // 2. Success State
  if (status === "success") {
    return (
      <AuthStatusCard
        icon={<CheckCircle2 className="h-6 w-6" />}
        iconVariant="emerald"
        title="Email Verified!"
        description="Your email address has been successfully confirmed. You can now log in to your dashboard."
      >
        <Link href="/login" className="w-full block">
          <Button variant="primary" className="w-full">
            Proceed to Login <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </Link>
      </AuthStatusCard>
    );
  }

  // 3. Error / Expired State with Resend Form
  return (
    <AuthStatusCard
      icon={<AlertTriangle className="h-6 w-6" />}
      iconVariant="rose"
      title="Verification Failed"
      description={errorMessage || "The verification link is invalid or has expired."}
    >
      <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 space-y-3 text-left">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
          <Mail className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          Request a New Link
        </div>

        <form onSubmit={handleResend} className="space-y-3">
          <Input
            type="email"
            placeholder="Enter your email address"
            value={resendEmail}
            onChange={(e) => setResendEmail(e.target.value)}
            required
          />

          {resendStatus && (
            <Alert variant={resendStatus.type === "success" ? "success" : "error"}>
              {resendStatus.message}
            </Alert>
          )}

          <Button
            type="submit"
            variant="outline"
            isLoading={isResending}
            className="w-full text-xs"
          >
            Send Verification Email
          </Button>
        </form>
      </div>

      <AuthFooterLink linkText="Back to Sign In" href="/login" />
    </AuthStatusCard>
  );
}
