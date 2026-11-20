import type { Metadata } from "next";
import React, { Suspense } from "react";
import { LoginForm } from "./_components/login-form";

/**
 * Authentication: Login Page (Server Component)
 * Exports route-specific metadata for search engine indexing and browser tab titles.
 *
 * [PROJECT-CUSTOMIZATION]:
 * 1. `title`: Becomes "Sign In | Starter" via the root layout title template.
 * 2. `description`: Custom meta description for the sign-in page.
 */
export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to access your dashboard, manage active device sessions, and review security settings.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="text-center text-zinc-500 py-12 text-sm">
          Loading sign in...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
