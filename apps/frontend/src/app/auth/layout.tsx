import type { Metadata } from "next";
import React from "react";

/**
 * OAuth Callback Route Group Layout
 * Strictly disallows search engine indexing across third-party auth handshakes.
 */
export const metadata: Metadata = {
  title: "Authenticating",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthCallbackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
