"use client";

import React from "react";
import type { Permission, Role } from "@starter/types";
import { usePermission } from "@/hooks/use-permission";

export interface CanProps {
  /**
   * Single atomic permission required to render children
   */
  permission?: Permission;

  /**
   * Multiple permissions required
   */
  permissions?: readonly Permission[];

  /**
   * Evaluation mode for multiple permissions:
   * - 'all' (default): user must possess all listed permissions
   * - 'any': user must possess at least one listed permission
   */
  mode?: "all" | "any";

  /**
   * Single role required (e.g. 'admin')
   */
  role?: Role;

  /**
   * Multiple acceptable roles (user must possess at least one)
   */
  roles?: readonly Role[];

  /**
   * Optional fallback content to display if unauthorized
   */
  fallback?: React.ReactNode;

  /**
   * Protected child elements
   */
  children: React.ReactNode;
}

/**
 * Declarative authorization guard for React UI components.
 *
 * Examples:
 *   // Guard with atomic permission:
 *   <Can permission="users:delete" fallback={<AccessDeniedTooltip />}>
 *     <DeleteUserButton />
 *   </Can>
 *
 *   // Guard with coarse-grained role:
 *   <Can role="admin">
 *     <AdminConsoleLink />
 *   </Can>
 *
 *   // Guard requiring any of multiple permissions:
 *   <Can permissions={["users:write", "users:delete"]} mode="any">
 *     <UserManagementActions />
 *   </Can>
 */
export function Can({
  permission,
  permissions,
  mode = "all",
  role,
  roles,
  fallback = null,
  children,
}: CanProps) {
  const { can, isRole, isActive } = usePermission();

  // Inactive users or visitors are strictly disallowed
  if (!isActive) {
    return <>{fallback}</>;
  }

  // 1. Single Role check
  if (role && !isRole(role)) {
    return <>{fallback}</>;
  }

  // 2. Multiple Roles check (OR logic: passes if user matches any specified role)
  if (roles && roles.length > 0 && !roles.some((r) => isRole(r))) {
    return <>{fallback}</>;
  }

  // 3. Single Permission check
  if (permission && !can(permission)) {
    return <>{fallback}</>;
  }

  // 4. Multiple Permissions check ('all' vs 'any')
  if (permissions && permissions.length > 0) {
    const isAllowed =
      mode === "any"
        ? permissions.some((p) => can(p))
        : permissions.every((p) => can(p));

    if (!isAllowed) {
      return <>{fallback}</>;
    }
  }

  return <>{children}</>;
}
