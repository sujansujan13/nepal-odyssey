import React from "react";
import {
  LayoutDashboard,
  Smartphone,
  KeyRound,
  Shield,
  Terminal,
  Compass,
} from "lucide-react";
import { PERMISSIONS, type Permission } from "@starter/types";

/**
 * Individual navigation leaf item
 */
export interface NavItem {
  /** Display label */
  label: string;
  /** Destination route path */
  href: string;
  /** Lucide icon component */
  icon: React.ComponentType<{ className?: string }>;
  /** Optional custom active route matcher */
  isActive?: (pathname: string) => boolean;
  /** Optional visual badge (e.g. "Live", "New", "Root", or count) */
  badge?: string | number;
  /** Badge color accent */
  badgeVariant?: "default" | "success" | "purple" | "amber";
  /** Required RBAC permission; hides item if user lacks permission */
  requiredPermission?: Permission;
  /** Whether link opens in a new tab */
  external?: boolean;
}

/**
 * Categorized group containing multiple navigation items
 */
export interface NavGroup {
  /** Unique category identifier */
  id: string;
  /** Group title rendered as uppercase section label (e.g. "PLATFORM", "SECURITY") */
  title: string;
  /** Child navigation items */
  items: NavItem[];
}

/**
 * Master Navigation Matrix
 * 
 * Central declarative source of truth for dashboard navigation.
 * To add new domain features (e.g. Travel Packages, Blog, Bookings),
 * simply add an item or section to this array.
 */
export const DASHBOARD_NAV_GROUPS: NavGroup[] = [
  {
    id: "platform",
    title: "Platform",
    items: [
      {
        label: "Overview",
        href: "/dashboard",
        icon: LayoutDashboard,
        isActive: (pathname) => pathname === "/dashboard",
      },
      // [PROJECT-CUSTOMIZATION]: Add future platform-level pages here (e.g. Analytics, Notifications)
    ],
  },
  {
    id: "security",
    title: "Security & Devices",
    items: [
      {
        label: "Active Sessions",
        href: "/dashboard/sessions",
        icon: Smartphone,
        isActive: (pathname) => pathname.startsWith("/dashboard/sessions"),
      },
      {
        label: "Connected Accounts",
        href: "/dashboard/security",
        icon: KeyRound,
        isActive: (pathname) => pathname.startsWith("/dashboard/security"),
      },
    ],
  },
  {
    id: "governance",
    title: "Administration",
    items: [
      {
        label: "Admin Console",
        href: "/dashboard/admin",
        icon: Shield,
        isActive: (pathname) => pathname.startsWith("/dashboard/admin"),
        requiredPermission: PERMISSIONS.USERS_READ,
      },
      {
        label: "Expedition CMS",
        href: "/admin",
        icon: Compass,
        isActive: (pathname) => pathname.startsWith("/admin"),
        badge: "CMS",
        badgeVariant: "amber",
        requiredPermission: PERMISSIONS.TRAVEL_CONTENT_MANAGE,
      },
      {
        label: "Root Enclave",
        href: "/superadmin",
        icon: Terminal,
        isActive: (pathname) => pathname.startsWith("/superadmin"),
        badge: "Root",
        badgeVariant: "purple",
        requiredPermission: PERMISSIONS.ROLES_MANAGE,
      },
    ],
  },
];

/**
 * Helper to determine whether a given navigation item is currently active.
 * Uses item.isActive if defined, or falls back to exact match for "/dashboard"
 * and prefix match for subpaths.
 */
export function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (item.isActive) {
    return item.isActive(pathname);
  }
  if (item.href === "/dashboard") {
    return pathname === "/dashboard";
  }
  return pathname.startsWith(item.href);
}

/**
 * Helper to filter navigation groups based on current user permissions.
 * Prunes unauthorized items and automatically drops empty groups.
 */
export function filterNavGroupsByPermissions(
  groups: NavGroup[],
  can: (permission: Permission) => boolean,
): NavGroup[] {
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => !item.requiredPermission || can(item.requiredPermission),
      ),
    }))
    .filter((group) => group.items.length > 0);
}
