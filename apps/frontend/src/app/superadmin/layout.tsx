"use client";

import React, { useState } from "react";
import { notFound, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { SidebarProvider } from "@/hooks/use-sidebar";
import { SuperadminSidebar } from "./_components/superadmin-sidebar";
import { SuperadminHeader } from "./_components/superadmin-header";

/**
 * SuperadminLayout Shell
 * 
 * Privileged command enclave layout establishing the dual-pane pattern:
 * 1. Global SidebarProvider: Manages sidebar width & mobile drawer.
 * 2. Left Pane (<SuperadminSidebar />): Collapsible desktop rail (w-64 <-> w-16).
 * 3. Right Pane: Scrollable content canvas capped with sticky header and zero-trust ribbon.
 * 4. Zero-Trust Authorization Guard: Renders standard 404 for unauthorized users.
 * 5. Theme Support: Full light & dark mode compatibility.
 */
export default function SuperadminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, isRole, isLoading, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Defense-in-depth: While authenticating, show a high-tech loader to prevent UI flash
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center space-y-4 transition-colors">
        <div className="relative">
          <div className="h-12 w-12 rounded-full border-2 border-purple-500/20 border-t-purple-500 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="h-2 w-2 rounded-full bg-purple-500 animate-pulse" />
          </div>
        </div>
        <div className="text-center space-y-1">
          <p className="text-xs font-mono font-medium text-slate-700 dark:text-slate-300">
            AUTHENTICATING ROOT PRIVILEGES
          </p>
          <p className="text-[11px] font-mono text-purple-600 dark:text-purple-400">
            Verifying enclave token &amp; cryptographic role claims...
          </p>
        </div>
      </div>
    );
  }

  // If user is hydrated and is NOT a superadmin, render standard 404
  if (!user || !isRole("superadmin")) {
    notFound();
  }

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
      <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-purple-500 selection:text-white transition-colors">
        {/* Left Pane: Collapsible Superadmin Sidebar (Desktop) */}
        <SuperadminSidebar />

        {/* Right Pane: Scrollable Content Canvas with Header & Footer */}
        <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto overflow-x-hidden">
          {/* Top Security Header */}
          <SuperadminHeader
            userName={user.name}
            userEmail={user.email}
            userAvatarUrl={user.avatarUrl}
            isLoggingOut={isLoggingOut}
            onLogout={handleLogout}
          />

          {/* Main Dynamic Page Content Canvas */}
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {children}
          </main>

          {/* Persistent Enclave Footer */}
          <footer className="border-t border-slate-200 dark:border-slate-800/60 py-4 px-6 text-center text-xs text-slate-500 font-mono mt-auto">
            Platform Governance Enclave • express-mongo-next-starter
          </footer>
        </div>
      </div>
    </SidebarProvider>
  );
}
