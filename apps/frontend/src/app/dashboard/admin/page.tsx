"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheck, RefreshCw } from "lucide-react";
import { usePermission } from "@/hooks/use-permission";
import { PERMISSIONS } from "@starter/types";
import {
  useAdminUsers,
  useAdminSystemStats,
  useUpdateUserStatus,
} from "@/hooks/queries/use-admin";
import type { AdminUserListItem } from "@/lib/api/admin/admin.api";
import { useDebounce } from "@/hooks/use-debounce";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { AdminPermissionDenied } from "./_components/admin-permission-denied";
import { AdminStatsGrid } from "./_components/admin-stats-grid";
import { AdminUsersTable } from "./_components/admin-users-table";

export default function AdminDashboardPage() {
  const { user, can, isActive, isLoading: isAuthLoading } = usePermission();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 350);
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);

  // Alerts feedback state
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Automatically reset to page 1 when query terms change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, roleFilter, statusFilter]);

  // Server-side paginated & filtered user query
  const {
    data: usersData,
    isLoading: isUsersLoading,
    isFetching: isUsersFetching,
    refetch: refetchUsers,
    isRefetching: isUsersRefetching,
  } = useAdminUsers({
    page,
    limit,
    search: debouncedSearch,
    role: roleFilter,
    status: statusFilter,
  });

  const {
    data: statsData,
    refetch: refetchStats,
    isRefetching: isStatsRefetching,
  } = useAdminSystemStats();

  const updateUserMutation = useUpdateUserStatus();

  // 1. Loading Skeleton
  if (isAuthLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 bg-zinc-100 dark:bg-zinc-900/60 rounded-2xl border border-zinc-200 dark:border-zinc-800" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 bg-zinc-100/80 dark:bg-zinc-900/40 rounded-xl border border-zinc-200 dark:border-zinc-800/60"
            />
          ))}
        </div>
        <div className="h-64 bg-zinc-100/80 dark:bg-zinc-900/40 rounded-2xl border border-zinc-200 dark:border-zinc-800/60" />
      </div>
    );
  }

  // 2. Strict Permission Guard (Requires users:read permission and active account)
  if (!isActive || !can(PERMISSIONS.USERS_READ)) {
    return <AdminPermissionDenied />;
  }

  const users = usersData?.data?.users ?? [];
  const pagination = usersData?.data?.pagination ?? {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  };
  const stats = statsData?.data;

  const hasActiveFilters = Boolean(
    searchTerm.trim() || roleFilter !== "all" || statusFilter !== "all",
  );

  const handleResetFilters = () => {
    setSearchTerm("");
    setRoleFilter("all");
    setStatusFilter("all");
    setPage(1);
  };

  const handleToggleActive = async (targetUser: AdminUserListItem) => {
    setActionError(null);
    setActionSuccess(null);
    try {
      await updateUserMutation.mutateAsync({
        userId: targetUser.id,
        data: { isActive: !targetUser.isActive },
      });
      setActionSuccess(
        `User ${targetUser.email} has been ${targetUser.isActive ? "deactivated" : "activated"}.`,
      );
    } catch (err: any) {
      setActionError(
        err.response?.data?.message || err.message || "Failed to update account status",
      );
    }
  };

  const handleToggleRole = async (targetUser: AdminUserListItem) => {
    setActionError(null);
    setActionSuccess(null);
    if (targetUser.role === "superadmin") {
      setActionError(
        "Superadmin accounts are root-protected and cannot be modified from the standard admin console.",
      );
      return;
    }
    const newRole = targetUser.role === "admin" ? "member" : "admin";
    try {
      await updateUserMutation.mutateAsync({
        userId: targetUser.id,
        data: { role: newRole },
      });
      setActionSuccess(
        `User ${targetUser.email} role changed to ${newRole.toUpperCase()}.`,
      );
    } catch (err: any) {
      setActionError(
        err.response?.data?.message || err.message || "Failed to update user role",
      );
    }
  };

  const handleBatchStatus = async (userIds: string[], isActive: boolean) => {
    setActionError(null);
    setActionSuccess(null);
    await Promise.all(
      userIds.map((userId) =>
        updateUserMutation.mutateAsync({
          userId,
          data: { isActive },
        }),
      ),
    );
    setActionSuccess(
      `Successfully ${isActive ? "activated" : "deactivated"} ${userIds.length} accounts.`,
    );
  };

  const handleRefreshAll = () => {
    refetchUsers();
    refetchStats();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Header with Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-white/80 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 shadow-sm backdrop-blur-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white flex items-center gap-2.5 font-serif">
            <ShieldCheck className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            Administrative Operations
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Real-time audit log, user privilege lifecycle, and backend telemetry.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleRefreshAll}
          isLoading={isUsersRefetching || isStatsRefetching}
          className="text-xs self-start sm:self-center"
        >
          <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Refresh Telemetry
        </Button>
      </div>

      {actionError && <Alert variant="error">{actionError}</Alert>}
      {actionSuccess && <Alert variant="success">{actionSuccess}</Alert>}

      {/* 2. System Vitals & Stats Grid */}
      <AdminStatsGrid stats={stats} />

      {/* 3. User Management Table with Server Search & Filters */}
      <AdminUsersTable
        users={users}
        pagination={pagination}
        isLoading={isUsersLoading}
        isFetching={isUsersFetching}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        roleFilter={roleFilter}
        onRoleFilterChange={setRoleFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onResetFilters={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
        onPageChange={setPage}
        onPageSizeChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
        currentUserId={user?.id}
        isActionPending={updateUserMutation.isPending}
        onToggleRole={handleToggleRole}
        onToggleActive={handleToggleActive}
        onBatchStatusChange={handleBatchStatus}
      />
    </div>
  );
}
