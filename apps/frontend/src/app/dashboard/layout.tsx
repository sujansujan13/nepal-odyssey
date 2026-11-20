"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { SidebarProvider } from "@/hooks/use-sidebar";
import { DashboardHeader } from "./_components/dashboard-header";
import { DashboardSidebar } from "./_components/dashboard-sidebar";

/**
 * DashboardLayout Shell
 * 
 * Production-grade app shell establishing the dual-pane architecture:
 * 1. SidebarProvider: Global state context managing desktop collapse & mobile drawer.
 * 2. Left Pane (<DashboardSidebar />): Collapsible desktop navigation (w-64 <-> w-16).
 * 3. Right Pane: Scrollable content canvas capped with sticky header and persistent footer.
 * 4. Client-side authentication guard: Redirects stale/unauthenticated sessions to /login.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Client-side guard: redirect unauthenticated sessions to /login
  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      router.replace("/login");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 selection:bg-emerald-500 selection:text-black transition-colors">
        {/* Left Pane: Collapsible Desktop Sidebar (hidden on mobile) */}
        <DashboardSidebar />

        {/* Right Pane: Scrollable Canvas with Sticky Header & Page Content */}
        <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto overflow-x-hidden">
          {/* Top Sticky Header Bar */}
          <DashboardHeader
            userName={user?.name || "User"}
            userEmail={user?.email || ""}
            userAvatarUrl={user?.avatarUrl}
            userRole={user?.role}
            isLoggingOut={isLoggingOut}
            onLogout={handleLogout}
          />

          {/* Main Dynamic Page Content */}
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {children}
          </main>

          {/* Persistent Bottom Footer */}
          <footer className="border-t border-zinc-200 dark:border-zinc-800/60 py-6 text-center text-xs text-zinc-500 font-mono px-4 mt-auto">
            express-mongo-next-starter • Authenticated Session Center
          </footer>
        </div>
      </div>
    </SidebarProvider>
  );
}
