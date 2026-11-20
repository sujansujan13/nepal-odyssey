"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import {
  type User,
  type Role,
  type Permission,
  ROLE_PERMISSIONS,
  hasPermission,
} from "@starter/types";
import type { LoginInput, RegisterInput } from "@starter/validations";
import {
  getMe,
  loginUser,
  logoutUser,
  logoutAllDevices,
  registerUser,
} from "@/lib/api/auth/auth.api";
import { setAuthToken } from "@/lib/api/client";

/**
 * Interface contract for Authentication Context
 */
interface AuthContextType {
  user: User | null;
  role: Role | null;
  isActive: boolean;
  permissions: readonly Permission[];
  can: (permission: Permission) => boolean;
  cannot: (permission: Permission) => boolean;
  isRole: (role: Role) => boolean;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginInput) => Promise<void>;
  loginWithToken: (token: string) => Promise<void>;
  register: (data: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUser: (patch: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Sets a lightweight, non-sensitive session flag cookie for Next.js Middleware.
 * This ensures the Edge middleware can redirect immediately without blocking on a network request.
 */
function setSessionIndicator(hasSession: boolean, role?: string) {
  if (typeof document === "undefined") return;
  if (hasSession) {
    // 7-day expiration matching backend refresh token TTL
    document.cookie = "hasSession=true; path=/; max-age=604800; SameSite=Lax";
    if (role) {
      document.cookie = `userRole=${encodeURIComponent(role)}; path=/; max-age=604800; SameSite=Lax`;
    }
  } else {
    document.cookie = "hasSession=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0";
    document.cookie = "userRole=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0";
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  /**
   * Hydrates the user profile from the backend.
   * Leverages the Axios 401 interceptor: if access token is missing in memory
   * but an HTTP-only refresh cookie exists, Axios silently refreshes the token first.
   */
  const refreshUser = useCallback(async () => {
    try {
      const res = await getMe();
      if (res.data) {
        setUser(res.data);
        setSessionIndicator(true, res.data.role);
      }
    } catch {
      setUser(null);
      setSessionIndicator(false);
      setAuthToken(null);
    }
  }, []);

  /**
   * Hydrate session silently on initial application load.
   */
  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      // If we are landing on the OAuth success callback, let oauth-success hydrate the token
      if (
        typeof window !== "undefined" &&
        window.location.pathname.startsWith("/auth/oauth-success")
      ) {
        setIsLoading(false);
        return;
      }

      // If no session indicator exists, skip silent hydration to avoid redundant 401 logs
      if (typeof document !== "undefined" && !document.cookie.includes("hasSession=true")) {
        if (isMounted) {
          setIsLoading(false);
        }
        return;
      }

      try {
        const res = await getMe();
        if (isMounted && res.data) {
          setUser(res.data);
          setSessionIndicator(true, res.data.role);
        }
      } catch {
        if (isMounted) {
          setUser(null);
          setSessionIndicator(false);
          setAuthToken(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  /**
   * Log in using email and password.
   */
  const login = async (data: LoginInput) => {
    const res = await loginUser(data);
    if (res.data?.user) {
      setUser(res.data.user);
      setSessionIndicator(true, res.data.user.role);
    }
  };

  /**
   * Log in using an access token (used by OAuth callback flow).
   */
  const loginWithToken = async (token: string) => {
    setAuthToken(token);
    const res = await getMe();
    if (res.data) {
      setUser(res.data);
      setSessionIndicator(true, res.data.role);
    }
  };

  /**
   * Register a new user account.
   */
  const register = async (data: RegisterInput) => {
    await registerUser(data);
  };

  /**
   * Log out current device session.
   */
  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setSessionIndicator(false);
      setAuthToken(null);
    }
  };

  /**
   * Log out across all devices and sessions.
   */
  const logoutAll = async () => {
    try {
      await logoutAllDevices();
    } finally {
      setUser(null);
      setSessionIndicator(false);
      setAuthToken(null);
    }
  };

  const role = user?.role ?? null;
  const isActive = Boolean(user && user.isActive);

  // Inactive users or unauthenticated visitors have zero effective permissions
  const permissions: readonly Permission[] =
    isActive && role ? (ROLE_PERMISSIONS[role] ?? []) : [];

  const can = useCallback(
    (permission: Permission): boolean => {
      if (!isActive || !role) return false;
      return hasPermission(role, permission);
    },
    [isActive, role],
  );

  const cannot = useCallback(
    (permission: Permission): boolean => !can(permission),
    [can],
  );

  const isRole = useCallback(
    (targetRole: Role): boolean => {
      if (!isActive || !role) return false;
      return role === targetRole;
    },
    [isActive, role],
  );

  const updateUser = useCallback((patch: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : null));
  }, []);

  const value: AuthContextType = {
    user,
    role,
    isActive,
    permissions,
    can,
    cannot,
    isRole,
    isLoading,
    isAuthenticated: Boolean(user),
    login,
    loginWithToken,
    register,
    logout,
    logoutAll,
    refreshUser,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Custom hook to consume AuthContext cleanly.
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

