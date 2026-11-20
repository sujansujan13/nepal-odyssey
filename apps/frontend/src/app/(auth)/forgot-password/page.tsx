import type { Metadata } from "next";
import React from "react";
import { ForgotPasswordForm } from "./_components/forgot-password-form";

/**
 * Authentication: Forgot Password Page (Server Component)
 * Exports route-specific metadata for search engine indexing and browser tab titles.
 *
 * [PROJECT-CUSTOMIZATION]:
 * 1. `title`: Becomes "Reset Password | Starter" via the root layout title template.
 * 2. `description`: Custom meta description for the account recovery page.
 */
export const metadata: Metadata = {
  title: "Reset Password",
  description:
    "Request a password reset link to regain access to your express-mongo-next-starter account.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
