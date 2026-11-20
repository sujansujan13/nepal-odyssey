import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility function to merge Tailwind CSS class names safely without style collisions.
 * Follows DRY and KISS principles.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format timestamp into human-readable relative time (e.g. "Active 2m ago").
 */
export function formatRelativeTime(dateInput: string | Date | undefined): string {
  if (!dateInput) return "Unknown";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const now = new Date();
  const diffInSeconds = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 1000));

  if (diffInSeconds < 60) return "Just now";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) return `${diffInDays}d ago`;
  return date.toLocaleDateString();
}

/**
 * Parses user-agent string into friendly device and browser information.
 */
export function parseDeviceType(userAgent: string): {
  type: "mobile" | "desktop" | "tablet";
  name: string;
} {
  const ua = userAgent.toLowerCase();
  const isTablet = /(ipad|tablet|(android(?!.*mobile))|kindle|playbook)/.test(ua);
  const isMobile = !isTablet && /(mobi|ipod|phone|blackberry|iphone)/.test(ua);

  let browser = "Browser";
  if (ua.includes("edg/")) browser = "Edge";
  else if (ua.includes("chrome") && !ua.includes("chromium")) browser = "Chrome";
  else if (ua.includes("safari") && !ua.includes("chrome")) browser = "Safari";
  else if (ua.includes("firefox")) browser = "Firefox";

  let os = "Device";
  if (ua.includes("macintosh") || ua.includes("mac os")) os = "macOS";
  else if (ua.includes("windows")) os = "Windows";
  else if (ua.includes("android")) os = "Android";
  else if (ua.includes("iphone") || ua.includes("ipad")) os = "iOS";
  else if (ua.includes("linux")) os = "Linux";

  return {
    type: isTablet ? "tablet" : isMobile ? "mobile" : "desktop",
    name: `${browser} on ${os}`,
  };
}

