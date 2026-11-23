import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "@/providers/query-provider";
import { AuthProvider } from "@/context/auth-context";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
});

// [PROJECT-CUSTOMIZATION]: Set your live production domain in .env.local (NEXT_PUBLIC_APP_URL).
// Falls back to http://localhost:3000 during local development and build-time prerendering.
const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  // metadataBase is required by Next.js to resolve relative URLs for canonical links, OG images, and icons
  metadataBase: new URL(siteUrl),

  // [PROJECT-CUSTOMIZATION]: Update application title and brand name template.
  // The %s placeholder will be replaced by child route titles (e.g. "Sign In | Starter").
  title: {
    default: "Express Mongo Next Starter — Production Auth & Session Boilerplate",
    template: "%s | Starter",
  },

  // [PROJECT-CUSTOMIZATION]: Update description for search engine snippets (keep between 140-160 chars)
  description:
    "Production-grade full-stack boilerplate featuring Express 5, MongoDB, Next.js 16 App Router, JWT rotation, and multi-device sessions.",

  // [PROJECT-CUSTOMIZATION]: Update keywords relevant to your SaaS or project domain
  keywords: [
    "nextjs",
    "express",
    "mongodb",
    "authentication",
    "session-management",
    "jwt",
    "starter-kit",
    "typescript",
  ],

  // [PROJECT-CUSTOMIZATION]: Author and publisher branding
  authors: [{ name: "Starter Project Team" }],
  creator: "Starter Project Team",
  publisher: "Starter Project Team",

  // Canonical URL preventing duplicate-content penalties across query params or mirrors
  alternates: {
    canonical: "./",
  },

  // Open Graph metadata for rich social previews (LinkedIn, Facebook, Discord, Slack, etc.)
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "./",
    siteName: "Express Mongo Next Starter",
    title: "Express Mongo Next Starter — Production Full-Stack Boilerplate",
    description:
      "Production-grade full-stack boilerplate featuring Express 5, MongoDB, Next.js 16 App Router, JWT rotation, and multi-device sessions.",
  },

  // Twitter/X Summary Card configuration
  twitter: {
    card: "summary_large_image",
    title: "Express Mongo Next Starter",
    description:
      "Production-grade full-stack boilerplate featuring Express 5, MongoDB, Next.js 16 App Router, JWT rotation, and multi-device sessions.",
    // [PROJECT-CUSTOMIZATION]: Replace with your project or company X/Twitter handle (e.g. "@yourproduct")
    site: "@starter",
    creator: "@starter",
  },

  // Search crawler directives and snippet preview capabilities
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 transition-colors">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <QueryProvider>
            <AuthProvider>
              {children}
              <Toaster />
            </AuthProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
