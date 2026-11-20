import React from "react";
import { Activity, Users, LayoutDashboard, Shield } from "lucide-react";

export interface SuperadminNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeVariant?: "purple" | "default";
}

export interface SuperadminNavGroup {
  id: string;
  title: string;
  items: SuperadminNavItem[];
}

export const SUPERADMIN_NAV_GROUPS: SuperadminNavGroup[] = [
  {
    id: "monitoring",
    title: "Telemetry & Health",
    items: [
      {
        label: "Platform Telemetry",
        href: "/superadmin",
        icon: Activity,
      },
    ],
  },
  {
    id: "governance",
    title: "Access Control",
    items: [
      {
        label: "User Directory",
        href: "/superadmin/users",
        icon: Users,
      },
    ],
  },
  {
    id: "app-bridge",
    title: "Platform Switch",
    items: [
      {
        label: "Tenant Admin",
        href: "/dashboard/admin",
        icon: Shield,
      },
      {
        label: "Main Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        badge: "App",
        badgeVariant: "purple",
      },
    ],
  },
];
