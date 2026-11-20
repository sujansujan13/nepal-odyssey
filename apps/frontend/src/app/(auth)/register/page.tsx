import type { Metadata } from "next";
import React from "react";
import { RegisterForm } from "./_components/register-form";

/**
 * Authentication: Register Page (Server Component)
 * Exports route-specific metadata for search engine indexing and browser tab titles.
 *
 * [PROJECT-CUSTOMIZATION]:
 * 1. `title`: Becomes "Create an Account | Starter" via the root layout title template.
 * 2. `description`: Custom meta description for the registration page.
 */
export const metadata: Metadata = {
  title: "Create an Account",
  description:
    "Register for an account on express-mongo-next-starter to explore full-stack auth flows, session management, and developer tools.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
