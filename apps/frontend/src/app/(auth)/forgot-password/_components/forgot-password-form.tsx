"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Mail, ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { forgotPassword } from "@/lib/api/auth/auth.api";
import { getErrorMessage } from "@/lib/api/client";
import { forgotPasswordSchema, type ForgotPasswordSchemaType } from "@starter/validations";
import { AuthStatusCard } from "../../_components/auth-status-card";
import { AuthFooterLink } from "../../_components/auth-footer-link";

export function ForgotPasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordSchemaType>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: ForgotPasswordSchemaType) => {
    setError(null);

    try {
      await forgotPassword(data.email.trim());
      setSubmittedEmail(data.email.trim());
    } catch (err) {
      setError(getErrorMessage(err, "Failed to submit password reset request."));
    }
  };

  // SUCCESS CONFIRMATION
  if (submittedEmail) {
    return (
      <AuthStatusCard
        icon={<Mail className="h-6 w-6" />}
        iconVariant="emerald"
        title="Check Your Inbox"
        description={
          <>
            If an account exists for{" "}
            <span className="font-semibold text-zinc-900 dark:text-white">{submittedEmail}</span>,
            we have sent instructions to reset your password.
          </>
        }
      >
        <p className="text-xs text-zinc-500 dark:text-zinc-500">
          Didn&apos;t receive the email? Check your spam folder or try again in a few minutes.
        </p>

        <Link href="/login" className="w-full block">
          <Button variant="outline" className="w-full">
            <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to Sign In
          </Button>
        </Link>
      </AuthStatusCard>
    );
  }

  // DEFAULT FORM
  return (
    <Card className="animate-in fade-in duration-200">
      <CardHeader>
        <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-2">
          <KeyRound className="h-5 w-5" />
        </div>
        <CardTitle>Reset Password</CardTitle>
        <CardDescription>
          Enter your account email address and we will send you a password reset link.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Account Email"
            type="email"
            placeholder="name@example.com"
            error={errors.email?.message}
            autoComplete="email"
            {...register("email")}
          />

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Send Reset Link <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </form>

        <AuthFooterLink
          linkText="Back to Sign In"
          href="/login"
          showBackArrow
        />
      </CardContent>
    </Card>
  );
}
