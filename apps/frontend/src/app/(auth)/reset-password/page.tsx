import type { Metadata } from "next";
import React, { Suspense } from "react";
import { ResetPasswordForm } from "./_components/reset-password-form";

/**
 * Authentication: Reset Password Page (Server Component)
 * Single-use token route: fenced off from search indexing with noindex, nofollow.
 *
 * [PROJECT-CUSTOMIZATION]:
 * 1. `title`: Becomes "Set New Password | Starter" via the root layout title template.
 * 2. `robots`: Strictly set to index: false, follow: false to protect token URLs.
 */
export const metadata: Metadata = {
  title: "Set New Password",
  description: "Set your new secure account password.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="text-center text-zinc-500 py-12 text-sm">
          Loading password reset...
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
