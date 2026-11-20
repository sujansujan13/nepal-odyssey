"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck, Lock, ArrowRight, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { PasswordStrength } from "@/components/auth/password-strength";
import { resetPassword } from "@/lib/api/auth/auth.api";
import { getErrorMessage } from "@/lib/api/client";
import { resetPasswordFormSchema, type ResetPasswordFormData } from "@starter/validations";
import { AuthStatusCard } from "../../_components/auth-status-card";

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [serverError, setServerError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = useWatch({ control, name: "password" });

  // 1. Missing Reset Token Guard
  if (!token) {
    return (
      <AuthStatusCard
        icon={<AlertTriangle className="h-6 w-6" />}
        iconVariant="rose"
        title="Missing Reset Token"
        description="This password reset link is invalid or incomplete."
      >
        <Link href="/forgot-password" className="w-full block">
          <Button variant="outline" className="w-full">
            Request a New Link
          </Button>
        </Link>
      </AuthStatusCard>
    );
  }

  const onSubmit = async (data: ResetPasswordFormData) => {
    setServerError(null);

    try {
      await resetPassword({ token, password: data.password });
      setIsSuccess(true);
    } catch (err) {
      setServerError(
        getErrorMessage(err, "Invalid or expired password reset link."),
      );
    }
  };

  // 2. Success State View
  if (isSuccess) {
    return (
      <AuthStatusCard
        icon={<ShieldCheck className="h-6 w-6" />}
        iconVariant="emerald"
        title="Password Reset Complete"
        description="Your new password has been set. For your security, all active device sessions have been invalidated."
      >
        <Link href="/login" className="w-full block">
          <Button variant="primary" className="w-full">
            Sign In with New Password <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </Link>
      </AuthStatusCard>
    );
  }

  // 3. Default Form View
  return (
    <Card className="animate-in fade-in duration-200">
      <CardHeader>
        <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-2">
          <Lock className="h-5 w-5" />
        </div>
        <CardTitle>Set New Password</CardTitle>
        <CardDescription>
          Enter and confirm your new secure account password below.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {serverError && <Alert variant="error">{serverError}</Alert>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Input
              label="New Password"
              type="password"
              placeholder="••••••••••••"
              error={errors.password?.message}
              autoComplete="new-password"
              {...register("password")}
            />
            <PasswordStrength password={passwordValue || ""} />
          </div>

          <Input
            label="Confirm New Password"
            type="password"
            placeholder="••••••••••••"
            error={errors.confirmPassword?.message}
            autoComplete="new-password"
            {...register("confirmPassword")}
          />

          <Button type="submit" className="w-full mt-2" isLoading={isSubmitting}>
            Update Password <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
