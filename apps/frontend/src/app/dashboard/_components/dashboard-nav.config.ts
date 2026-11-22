import React from "react";
import {
  LayoutDashboard,
  Smartphone,
  KeyRound,
  Shield,
  Terminal,
  Compass,
  MapPin,
  CalendarCheck2,
  MailQuestion,
  BookOpenText,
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
  /** Required exact role (e.g. 'superadmin'); hides item if user lacks role */
  requiredRole?: string;
  /** Whether link opens in a new tab */
  external?: boolean;
}

/**
 * Categorized group containing multiple navigation items
 */
export interface NavGroup {
  /** Unique category identifier */
  id: string;
  /** Group title rendered as uppercase section label (e.g. "PLATFORM", "WEBSITE") */
  title: string;
  /** Required exact role for the entire group */
  requiredRole?: string;
  /** Child navigation items */
  items: NavItem[];
}

/**
 * Master Navigation Matrix
 * 
 * Central declarative source of truth for dashboard navigation.
 * Sequence:
 * 1. Platform (Overview)
 * 2. Website (Tours, Destinations, Bookings, Inquiries, Blogs)
 * 3. Security & Devices (Active Sessions, Connected Accounts)
 * 4. Administration (Admin Console)
 * 5. Root Enclave (Superadmin only)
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
    ],
  },
  {
    id: "website",
    title: "Website",
    items: [
      {
        label: "Tours",
        href: "/dashboard/tours",
        icon: Compass,
        isActive: (pathname) => pathname.startsWith("/dashboard/tours"),
        requiredPermission: PERMISSIONS.TRAVEL_CONTENT_MANAGE,
      },
      {
        label: "Destinations",
        href: "/dashboard/destinations",
        icon: MapPin,
        isActive: (pathname) => pathname.startsWith("/dashboard/destinations"),
        requiredPermission: PERMISSIONS.TRAVEL_CONTENT_MANAGE,
      },
      {
        label: "Bookings",
        href: "/dashboard/bookings",
        icon: CalendarCheck2,
        isActive: (pathname) => pathname.startsWith("/dashboard/bookings"),
        requiredPermission: PERMISSIONS.BOOKINGS_READ_ANY,
      },
      {
        label: "Inquiries",
        href: "/dashboard/inquiries",
        icon: MailQuestion,
        isActive: (pathname) => pathname.startsWith("/dashboard/inquiries"),
        requiredPermission: PERMISSIONS.INQUIRIES_MANAGE,
      },
      {
        label: "Blogs",
        href: "/dashboard/blogs",
        icon: BookOpenText,
        isActive: (pathname) => pathname.startsWith("/dashboard/blogs"),
        requiredPermission: PERMISSIONS.TRAVEL_CONTENT_MANAGE,
      },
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
    id: "administration",
    title: "Administration",
    items: [
      {
        label: "Admin Console",
        href: "/dashboard/admin",
        icon: Shield,
        isActive: (pathname) => pathname.startsWith("/dashboard/admin"),
        requiredPermission: PERMISSIONS.USERS_READ,
      },
    ],
  },
  {
    id: "root-enclave",
    title: "Root Enclave",
    requiredRole: "superadmin",
    items: [
      {
        label: "Root Enclave",
        href: "/superadmin",
        icon: Terminal,
        isActive: (pathname) => pathname.startsWith("/superadmin"),
        badge: "Root",
        badgeVariant: "purple",
        requiredRole: "superadmin",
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
 * Helper to filter navigation groups based on current user permissions and role.
 * Prunes unauthorized items and automatically drops empty groups.
 */
export function filterNavGroupsByPermissions(
  groups: NavGroup[],
  can: (permission: Permission) => boolean,
  role?: string | null,
): NavGroup[] {
  return groups
    .filter((group) => !group.requiredRole || group.requiredRole === role)
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (item.requiredRole && item.requiredRole !== role) {
          return false;
        }
        if (item.requiredPermission && !can(item.requiredPermission)) {
          return false;
        }
        return true;
      }),
    }))
    .filter((group) => group.items.length > 0);
}
