"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { useAuth } from "@/hooks/use-auth";
import { resendVerification } from "@/lib/api/auth/auth.api";
import { getErrorMessage } from "@/lib/api/client";
import { loginSchema, type LoginSchemaType } from "@starter/validations";
import { UnverifiedEmailBanner } from "../../_components/unverified-email-banner";
import { AuthFooterLink } from "../../_components/auth-footer-link";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const [serverError, setServerError] = useState<string | null>(null);
  const [isUnverified, setIsUnverified] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const emailValue = useWatch({ control, name: "email" });

  const oauthErrorParam = searchParams.get("error");
  const oauthErrorMessage =
    oauthErrorParam === "oauth_denied"
      ? "Third-party sign in was cancelled or denied."
      : oauthErrorParam === "oauth_failed"
        ? "Third-party sign in failed. Please try again or use email."
        : null;

  const activeError = serverError || oauthErrorMessage;

  const onSubmit = async (data: LoginSchemaType) => {
    setServerError(null);
    setIsUnverified(false);
    setResendStatus(null);

    try {
      await login({ email: data.email.trim(), password: data.password });
      const redirectTo = searchParams.get("from") || "/dashboard";
      router.push(redirectTo);
    } catch (err) {
      const message = getErrorMessage(err, "Invalid email or password");
      setServerError(message);

      if (message.toLowerCase().includes("verify your email")) {
        setIsUnverified(true);
      }
    }
  };

  const handleResend = async () => {
    if (!emailValue) return;
    setIsResending(true);
    try {
      const res = await resendVerification(emailValue.trim());
      setResendStatus(res.message || "Verification email sent.");
    } catch (err) {
      setResendStatus(
        getErrorMessage(err, "Failed to send verification email."),
      );
    } finally {
      setIsResending(false);
    }
  };

  return (
    <Card className="animate-in fade-in duration-200">
      <CardHeader>
        <CardTitle>Welcome Back</CardTitle>
        <CardDescription>
          Enter your credentials to access your account dashboard.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {activeError && (
          <Alert variant="error">
            <div className="space-y-2">
              <p>{activeError}</p>
              {isUnverified && (
                <UnverifiedEmailBanner
                  onResend={handleResend}
                  isResending={isResending}
                  resendStatus={resendStatus}
                />
              )}
            </div>
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="name@example.com"
            error={errors.email?.message}
            autoComplete="email"
            {...register("email")}
          />

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="password"
                className="text-xs font-medium text-zinc-700 dark:text-zinc-300 tracking-wide"
              >
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
              >
                Forgot Password?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              placeholder="••••••••••••"
              error={errors.password?.message}
              autoComplete="current-password"
              {...register("password")}
            />
          </div>

          <Button type="submit" className="w-full mt-2" isLoading={isSubmitting}>
            Sign In <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </form>

        <OAuthButtons />

        <AuthFooterLink
          prompt="Don't have an account?"
          linkText="Create an Account"
          href="/register"
        />
      </CardContent>
    </Card>
  );
}
