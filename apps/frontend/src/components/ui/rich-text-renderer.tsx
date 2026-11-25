"use client";

import React, { useMemo } from "react";
import DOMPurify from "isomorphic-dompurify";
import { marked } from "marked";
import { cn } from "@/lib/utils";

export interface RichTextRendererProps {
  /** Raw HTML or Markdown string entered via the Rich Text Editor or API */
  content?: string;
  /** Optional custom CSS classes for typography and spacing */
  className?: string;
  /** Whether to render as an inline or block element (defaults to block) */
  as?: "div" | "article" | "section";
}

/**
 * Strips HTML tags and entities, producing a clean plain-text string
 * suitable for preview cards, truncated meta teasers, and inline badges.
 */
export function stripHtml(content?: string): string {
  if (!content) return "";
  return content
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Normalizes input: if content is raw Markdown (e.g., legacy or API payloads),
 * convert it into semantic HTML first so headings and lists are preserved.
 */
function toHtmlString(rawContent?: string): string {
  if (!rawContent || !rawContent.trim()) return "";
  const trimmed = rawContent.trim();

  // Check if string contains standard HTML block tags
  const hasHtml = /<\/?([a-z1-6]+)(?:\s+[^>]*>|>)/i.test(trimmed);
  if (hasHtml) {
    return trimmed;
  }

  // Fallback: convert markdown to HTML
  try {
    const parsed = marked.parse(trimmed, { async: false }) as string;
    return parsed.trim();
  } catch {
    return trimmed;
  }
}

/**
 * Configure DOMPurify safety hooks once at module load
 */
let isHookConfigured = false;
function setupPurifyHooks() {
  if (isHookConfigured) return;

  // 1. Force safe link attributes on external links (Anti-Reverse-Tabnabbing)
  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A") {
      const href = node.getAttribute("href") || "";
      if (href.startsWith("http://") || href.startsWith("https://")) {
        node.setAttribute("target", "_blank");
        node.setAttribute("rel", "noopener noreferrer");
      }
    }
  });

  // 2. Validate iframe origins to only allow whitelisted video embeds (YouTube / Vimeo)
  DOMPurify.addHook("uponSanitizeElement", (node, data) => {
    if (data.tagName === "iframe") {
      const src = (node as Element).getAttribute("src") || "";
      const isAllowedVideoHost =
        src.includes("youtube.com") ||
        src.includes("youtube-nocookie.com") ||
        src.includes("youtu.be") ||
        src.includes("player.vimeo.com");

      if (!isAllowedVideoHost) {
        node.parentNode?.removeChild(node);
      }
    }
  });

  isHookConfigured = true;
}

/**
 * RichTextRenderer Component
 *
 * Component-based architecture for securely rendering Rich Text HTML:
 * 1. Sanitizes HTML with DOMPurify against Stored XSS, script injection, and bad protocols.
 * 2. Whitelists custom Nepal Odyssey extensions (aside.callout-note, tables, YouTube embeds).
 * 3. Enforces `rel="noopener noreferrer"` on all links.
 * 4. Applies Tailwind typography (`prose prose-zinc dark:prose-invert`) for design consistency.
 */
export function RichTextRenderer({
  content,
  className,
  as: Component = "div",
}: RichTextRendererProps) {
  setupPurifyHooks();

  const sanitizedHtml = useMemo(() => {
    if (!content || !content.trim()) return "";

    const rawHtml = toHtmlString(content);

    return DOMPurify.sanitize(rawHtml, {
      ALLOWED_TAGS: [
        // Semantic Typography
        "h1", "h2", "h3", "h4", "h5", "h6",
        "p", "span", "strong", "em", "u", "s", "sub", "sup",
        "ul", "ol", "li",
        "blockquote", "code", "pre", "hr", "br",
        // Tables
        "table", "thead", "tbody", "tr", "th", "td",
        // Media & Embeds
        "img", "iframe",
        // Custom Callout Note Architecture
        "aside", "div",
      ],
      ALLOWED_ATTR: [
        "href", "target", "rel",
        "src", "alt", "title", "width", "height", "loading", "allowfullscreen",
        "class", "style",
        "data-callout-type", // Whitelist custom callout variant token
        "colspan", "rowspan",
      ],
      // Allow only safe web protocols
      ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
    });
  }, [content]);

  if (!sanitizedHtml) return null;

  return (
    <Component
      className={cn(
        "prose prose-zinc dark:prose-invert max-w-none text-sm sm:text-base leading-relaxed break-words [overflow-wrap:anywhere]",
        "prose-headings:font-serif prose-headings:font-bold prose-headings:tracking-tight",
        "prose-a:text-amber-600 dark:prose-a:text-amber-400 prose-a:underline prose-a:underline-offset-4 hover:prose-a:text-amber-700 dark:hover:prose-a:text-amber-300",
        "prose-img:rounded-2xl prose-img:border prose-img:border-zinc-200 dark:prose-img:border-zinc-800 prose-img:shadow-sm",
        "prose-table:border-collapse prose-table:w-full",
        className,
      )}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
}
