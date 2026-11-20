import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { HeroSection } from "./_components/hero-section";
import { FeaturesGrid } from "./_components/features-grid";

// [PROJECT-CUSTOMIZATION]: Homepage metadata configuration
export const metadata: Metadata = {
  title: "Express Mongo Next Starter — Production Full-Stack Boilerplate",
  description:
    "Production-grade full-stack boilerplate featuring Express 5, MongoDB, Next.js 16 App Router, JWT rotation, and multi-device sessions.",
};

// [PROJECT-CUSTOMIZATION]: Canonical base URL for structured data links
const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

// [PROJECT-CUSTOMIZATION]: Schema.org SoftwareApplication definition for search engine rich results
const softwareApplicationSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Express Mongo Next Starter",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "All",
  url: siteUrl,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description:
    "Production-grade full-stack boilerplate featuring Express 5, MongoDB, Next.js 16 App Router, JWT rotation, and multi-device sessions.",
  featureList: [
    "JWT Authentication with In-Memory Tokens & HTTP-Only Refresh Rotation",
    "Multi-Device Session Management and Remote Invalidation",
    "OAuth 2.0 Integration (Google & GitHub) with Lockout Safeguards",
    "Dual Local & Cloudinary Media Storage Engine",
    "Role-Based Access Control (RBAC) with Administrative Console",
    "Enterprise Reusable Pagination & Debounced Server Search",
  ],
  browserRequirements: "Requires JavaScript. Requires HTML5.",
  softwareVersion: "0.1.0",
  author: {
    "@type": "Organization",
    name: "Starter Project Team",
    url: siteUrl,
  },
};

/**
 * Public Landing Page
 * 
 * Serves the root path ('/'). Nested inside (web)/layout.tsx,
 * which persistently mounts the PublicHeader and PublicFooter.
 */
export default function HomePage() {
  return (
    <>
      {/* Schema.org JSON-LD Structured Data */}
      <JsonLd data={softwareApplicationSchema} />

      {/* Main Landing Page Content */}
      <main className="max-w-5xl mx-auto px-6 py-20 flex flex-col items-center text-center">
        <HeroSection />
        <FeaturesGrid />
      </main>
    </>
  );
}
