"use client";

import { useAuth } from "@/context/auth-context";

/**
 * Ergonomic hook for declarative permission and role authorization checks in React components.
 *
 * Example:
 *   const { can, cannot, isRole, role, isActive } = usePermission();
 *   if (can("users:delete")) { ... }
 */
export function usePermission() {
  const {
    user,
    role,
    isActive,
    permissions,
    can,
    cannot,
    isRole,
    isAuthenticated,
    isLoading,
  } = useAuth();

  return {
    user,
    role,
    isActive,
    permissions,
    can,
    cannot,
    isRole,
    isAuthenticated,
    isLoading,
  };
}
