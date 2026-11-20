"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "starter_dashboard_sidebar_collapsed";

interface SidebarContextValue {
  /** Whether the desktop sidebar is in compact icon-rail mode (w-16) */
  isCollapsed: boolean;
  /** Whether the mobile slide-over off-canvas drawer is open */
  isMobileOpen: boolean;
  /** Toggle desktop sidebar between expanded (w-64) and collapsed (w-16) */
  toggleCollapse: () => void;
  /** Explicitly set desktop collapsed state */
  setCollapsed: (collapsed: boolean) => void;
  /** Toggle mobile slide-over drawer */
  toggleMobile: () => void;
  /** Close mobile slide-over drawer */
  closeMobile: () => void;
  /** Open mobile slide-over drawer */
  openMobile: () => void;
}

const SidebarContext = createContext<SidebarContextValue | undefined>(undefined);

interface SidebarProviderProps {
  children: React.ReactNode;
  /** Optional initial default state before reading localStorage */
  defaultCollapsed?: boolean;
}

/**
 * SidebarProvider
 * 
 * Manages dual-mode sidebar layout state across the authenticated dashboard:
 * 1. Desktop: Remembers collapsed (rail) vs expanded state in localStorage.
 * 2. Mobile: Coordinates off-canvas drawer open/close and auto-closes on route navigation.
 * 3. Keyboard shortcut: Cmd/Ctrl + B toggles desktop sidebar collapse.
 */
export function SidebarProvider({
  children,
  defaultCollapsed = false,
}: SidebarProviderProps) {
  const pathname = usePathname();

  // Desktop collapsed state (defaults to false on server to avoid hydration mismatch)
  const [isCollapsed, setIsCollapsed] = useState<boolean>(defaultCollapsed);

  // Mobile drawer state (always starts closed)
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);

  // 1. Hydrate desktop state from localStorage after mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        setIsCollapsed(stored === "true");
      }
    } catch {
      // Gracefully ignore storage quota / sandbox restrictions
    }
  }, []);

  // 2. Auto-close mobile drawer whenever route changes
  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  // 3. Desktop toggle with persistent storage
  const setCollapsed = useCallback((value: boolean) => {
    setIsCollapsed(value);
    try {
      localStorage.setItem(STORAGE_KEY, String(value));
    } catch {
      // Gracefully ignore storage write failures
    }
  }, []);

  const toggleCollapse = useCallback(() => {
    setCollapsed(!isCollapsed);
  }, [isCollapsed, setCollapsed]);

  // 4. Mobile drawer controls
  const openMobile = useCallback(() => setIsMobileOpen(true), []);
  const closeMobile = useCallback(() => setIsMobileOpen(false), []);
  const toggleMobile = useCallback(() => setIsMobileOpen((prev) => !prev), []);

  // 5. Global keyboard shortcut: Cmd+B (Mac) or Ctrl+B (Windows/Linux)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Check for Cmd+B or Ctrl+B
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "b") {
        // Do not trigger if typing in an input, textarea, or contentEditable element
        const target = event.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.isContentEditable)
        ) {
          return;
        }

        event.preventDefault();
        // On desktop viewports, toggle desktop collapse; on mobile, toggle mobile drawer
        if (window.innerWidth >= 768) {
          toggleCollapse();
        } else {
          toggleMobile();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleCollapse, toggleMobile]);

  const value = useMemo<SidebarContextValue>(
    () => ({
      isCollapsed,
      isMobileOpen,
      toggleCollapse,
      setCollapsed,
      toggleMobile,
      closeMobile,
      openMobile,
    }),
    [
      isCollapsed,
      isMobileOpen,
      toggleCollapse,
      setCollapsed,
      toggleMobile,
      closeMobile,
      openMobile,
    ],
  );

  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  );
}

/**
 * useSidebar Hook
 * 
 * Access sidebar collapsed state and drawer controls.
 * Must be used within a <SidebarProvider>.
 */
export function useSidebar(): SidebarContextValue {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a <SidebarProvider>");
  }
  return context;
}
