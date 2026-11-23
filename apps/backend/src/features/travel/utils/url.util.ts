/**
 * Robust, production-grade slug and URL parsing utilities.
 */

/**
 * Converts any title or string to a standard URL slug.
 * Removes special characters, trims hyphens, and lowercases.
 */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .normalize("NFD") // split accent characters
    .replace(/[\u0300-\u036f]/g, "") // remove accents
    .replace(/[^a-z0-9\s-]/g, "") // remove invalid chars
    .replace(/\s+/g, "-") // collapse whitespace to single -
    .replace(/-+/g, "-") // collapse multiple - to single -
    .replace(/^-+|-+$/g, ""); // trim leading/trailing -
}

/**
 * Extracts and canonicalizes the slug from a user-supplied URL or path.
 * Handles inputs like:
 * - "https://nepalodyssey.com/tours/everest-base-camp" -> "everest-base-camp"
 * - "/tours/everest-base-camp/" -> "everest-base-camp"
 * - "everest-base-camp" -> "everest-base-camp"
 */
export function extractSlugFromUrl(urlOrSlug: string): string {
  if (!urlOrSlug) return "";
  let path = urlOrSlug.trim();

  // Strip protocol and domain if present
  try {
    if (path.includes("://")) {
      const parsed = new URL(path);
      path = parsed.pathname;
    }
  } catch {
    // If not a full URL, continue with path
  }

  // Strip trailing slashes and query strings/hashes
  path = path.split("?")[0].split("#")[0].replace(/\/+$/, "");

  // Take the last segment
  const segments = path.split("/").filter(Boolean);
  const lastSegment = segments[segments.length - 1] || path;

  return slugify(lastSegment);
}

/**
 * Normalizes a canonical relative URL for an entity prefix.
 * e.g. ("tours", "everest-base-camp") -> "/tours/everest-base-camp"
 */
export function buildCanonicalUrl(prefix: string, slug: string): string {
  const cleanPrefix = prefix.replace(/^\/+|\/+$/g, "");
  const cleanSlug = slugify(slug);
  return `/${cleanPrefix}/${cleanSlug}`;
}
