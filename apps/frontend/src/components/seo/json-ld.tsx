import React from "react";

/**
 * Type-Safe Schema.org JSON-LD Structured Data Component
 * Injects Schema.org data for search engine bots (Google, Bing) to parse rich snippets.
 *
 * [PROJECT-CUSTOMIZATION]:
 * You can pass any valid Schema.org object (SoftwareApplication, WebSite, Organization, Article, etc.)
 */
interface JsonLdProps {
  data: Record<string, unknown>;
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
