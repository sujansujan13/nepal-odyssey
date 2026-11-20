"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { PasswordStrength } from "@/components/auth/password-strength";
import { registerUser, resendVerification } from "@/lib/api/auth/auth.api";
import { getErrorMessage } from "@/lib/api/client";
import { registerSchema, type RegisterSchemaType } from "@starter/validations";
import { AuthStatusCard } from "../../_components/auth-status-card";
import { AuthFooterLink } from "../../_components/auth-footer-link";

export function RegisterForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  // Resend state inside success view
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterSchemaType>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const passwordValue = useWatch({ control, name: "password" });

  const onSubmit = async (data: RegisterSchemaType) => {
    setServerError(null);

    try {
      await registerUser({
        name: data.name.trim(),
        email: data.email.trim(),
        password: data.password,
      });
      setRegisteredEmail(data.email.trim());
    } catch (err) {
      setServerError(getErrorMessage(err, "Registration failed. Please try again."));
    }
  };

  const handleResend = async () => {
    if (!registeredEmail) return;
    setIsResending(true);
    setResendMessage(null);
    try {
      const res = await resendVerification(registeredEmail);
      setResendMessage(res.message || "Verification email resent successfully.");
    } catch (err) {
      setResendMessage(getErrorMessage(err, "Failed to resend verification email."));
    } finally {
      setIsResending(false);
    }
  };

  // SUCCESS STATE VIEW
  if (registeredEmail) {
    return (
      <AuthStatusCard
        icon={<Mail className="h-6 w-6" />}
        iconVariant="emerald"
        title="Check Your Email"
        description={
          <>
            We sent a verification link to{" "}
            <span className="font-semibold text-zinc-900 dark:text-white">{registeredEmail}</span>.
            Please verify your email to activate your account.
          </>
        }
      >
        {resendMessage && <Alert variant="info">{resendMessage}</Alert>}

        <div className="pt-2 flex flex-col gap-3">
          <Button
            variant="outline"
            onClick={handleResend}
            isLoading={isResending}
            className="w-full"
          >
            Didn&apos;t receive it? Resend Email
          </Button>

          <Link href="/login" className="w-full">
            <Button variant="primary" className="w-full">
              Proceed to Login <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </div>
      </AuthStatusCard>
    );
  }

  // DEFAULT REGISTRATION FORM
  return (
    <Card className="animate-in fade-in duration-200">
      <CardHeader>
        <CardTitle>Create an Account</CardTitle>
        <CardDescription>
          Enter your details below to create your starter account.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {serverError && <Alert variant="error">{serverError}</Alert>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="John Doe"
            error={errors.name?.message}
            autoComplete="name"
            {...register("name")}
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="name@example.com"
            error={errors.email?.message}
            autoComplete="email"
            {...register("email")}
          />

          <div className="space-y-2">
            <Input
              label="Password"
              type="password"
              placeholder="••••••••••••"
              error={errors.password?.message}
              autoComplete="new-password"
              {...register("password")}
            />
            <PasswordStrength password={passwordValue || ""} />
          </div>

          <Button
            type="submit"
            className="w-full mt-2"
            isLoading={isSubmitting}
          >
            Create Account
          </Button>
        </form>

        <OAuthButtons />

        <AuthFooterLink
          prompt="Already have an account?"
          linkText="Sign In"
          href="/login"
        />
      </CardContent>
    </Card>
  );
}
