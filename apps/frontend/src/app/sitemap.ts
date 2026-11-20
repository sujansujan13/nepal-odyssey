import type { MetadataRoute } from "next";

/**
 * Dynamic XML Sitemap Generator
 * Automatically serves /sitemap.xml from the Next.js App Router.
 *
 * [PROJECT-CUSTOMIZATION]:
 * 1. `baseUrl`: Derived from NEXT_PUBLIC_APP_URL. Update in production to your verified canonical domain.
 * 2. Add new public marketing/content routes (e.g. /pricing, /about, /blog) as you build them.
 * 3. Adjust `changeFrequency` ("always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never")
 *    and `priority` (0.0 to 1.0) to tell crawlers which pages are most critical.
 * 4. NEVER include authenticated paths (/dashboard) or security-token pages in the sitemap.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // [PROJECT-CUSTOMIZATION]: Production domain base
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const currentDate = new Date().toISOString();

  return [
    {
      // Primary Landing / Homepage
      url: `${baseUrl}`,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      // Authentication - Login Entrypoint
      url: `${baseUrl}/login`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      // Authentication - User Registration Entrypoint
      url: `${baseUrl}/register`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      // Authentication - Account Recovery
      url: `${baseUrl}/forgot-password`,
      lastModified: currentDate,
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];
}
