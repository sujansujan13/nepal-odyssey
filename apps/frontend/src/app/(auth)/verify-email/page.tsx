import type { Metadata } from "next";
import React, { Suspense } from "react";
import { VerifyEmailForm } from "./_components/verify-email-form";

/**
 * Authentication: Verify Email Page (Server Component)
 * Single-use token route: fenced off from search indexing with noindex, nofollow.
 *
 * [PROJECT-CUSTOMIZATION]:
 * 1. `title`: Becomes "Verify Email | Starter" via the root layout title template.
 * 2. `robots`: Strictly set to index: false, follow: false to protect token URLs.
 */
export const metadata: Metadata = {
  title: "Verify Email",
  description: "Confirm your email address to activate your account.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="text-center text-zinc-500 py-12 text-sm">
          Loading verification...
        </div>
      }
    >
      <VerifyEmailForm />
    </Suspense>
  );
}
