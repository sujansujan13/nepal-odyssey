import type { MetadataRoute } from "next";

/**
 * Production Search Engine Crawler Directives (RFC 9309)
 * Automatically serves /robots.txt from the Next.js App Router.
 *
 * [PROJECT-CUSTOMIZATION]:
 * 1. Adjust `NEXT_PUBLIC_APP_URL` in .env.local to point to your live domain in production.
 * 2. Add or remove paths in `allow` for public landing pages.
 * 3. Add or remove paths in `disallow` to fence off private dashboards, token handlers, and internal APIs.
 */
export default function robots(): MetadataRoute.Robots {
  // [PROJECT-CUSTOMIZATION]: Define base URL from environment or fallback to localhost
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  return {
    rules: [
      {
        userAgent: "*",
        // Public pages that search engine bots are explicitly encouraged to crawl & index
        allow: ["/", "/login", "/register", "/forgot-password"],
        // Private routes, auth callbacks, internal control plane, and token-based action links
        disallow: [
          "/dashboard/",
          "/dashboard/*",
          "/superadmin/",
          "/superadmin/*",
          "/auth/",
          "/api/",
          "/verify-email",
          "/reset-password",
        ],
      },
    ],
    // Points search engine crawlers directly to your dynamic XML sitemap
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
