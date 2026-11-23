"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { SidebarProvider } from "@/hooks/use-sidebar";
import { DashboardHeader } from "./_components/dashboard-header";
import { DashboardSidebar } from "./_components/dashboard-sidebar";

function DashboardShell({ children }: { children: React.ReactNode }) {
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
      <div className="flex h-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 selection:bg-amber-500 selection:text-zinc-950 transition-colors">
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
        </div>
      </div>
    </SidebarProvider>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-screen bg-zinc-50 dark:bg-zinc-950 animate-pulse flex items-center justify-center">
          <div className="h-8 w-8 rounded-lg bg-amber-500/20 animate-spin border-2 border-amber-500 border-t-transparent" />
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
