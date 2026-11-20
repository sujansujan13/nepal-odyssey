"use client";

import React, { useState } from "react";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import {
  useSuperadminUsers,
  useUpdateSuperadminUserRole,
  useUpdateSuperadminUserStatus,
  usePurgeSuperadminUser,
} from "@/hooks/queries/use-superadmin";
import type { SuperadminUserItem } from "@/lib/api/superadmin/superadmin.api";
import type { Role } from "@starter/types";
import { useAuth } from "@/hooks/use-auth";
import { Alert } from "@/components/ui/alert";
import { UsersFilterBar } from "./_components/users-filter-bar";
import { UsersTable } from "./_components/users-table";
import { RoleMutationModal } from "./_components/role-mutation-modal";
import { UserPurgeModal } from "./_components/user-purge-modal";

export default function SuperadminUsersPage() {
  const { user: currentOperator } = useAuth();

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Modal states
  const [roleModalUser, setRoleModalUser] = useState<SuperadminUserItem | null>(null);
  const [targetRole, setTargetRole] = useState<Role>("member");
  const [purgeModalUser, setPurgeModalUser] = useState<SuperadminUserItem | null>(null);
  const [confirmPurgeEmail, setConfirmPurgeEmail] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Queries & Mutations
  const { data, isLoading, isPlaceholderData } = useSuperadminUsers({
    page,
    limit,
    search: search.trim() || undefined,
    role: roleFilter as any,
    status: statusFilter as any,
  });

  const updateRoleMutation = useUpdateSuperadminUserRole();
  const updateStatusMutation = useUpdateSuperadminUserStatus();
  const purgeUserMutation = usePurgeSuperadminUser();

  const handleOpenRoleModal = (u: SuperadminUserItem) => {
    setActionError(null);
    setActionSuccess(null);
    setRoleModalUser(u);
    setTargetRole(u.role);
  };

  const handleExecuteRoleChange = async () => {
    if (!roleModalUser) return;
    setActionError(null);

    try {
      await updateRoleMutation.mutateAsync({
        userId: roleModalUser.id,
        role: targetRole,
      });
      setActionSuccess(
        `Role for "${roleModalUser.name}" successfully updated to ${targetRole.toUpperCase()}`,
      );
      setRoleModalUser(null);
    } catch (err: any) {
      setActionError(err?.response?.data?.message || err?.message || "Failed to update role");
    }
  };

  const handleToggleStatus = async (u: SuperadminUserItem) => {
    setActionError(null);
    setActionSuccess(null);
    try {
      await updateStatusMutation.mutateAsync({
        userId: u.id,
        isActive: !u.isActive,
      });
      setActionSuccess(
        `Account for "${u.name}" ${!u.isActive ? "activated" : "deactivated"} successfully.`,
      );
    } catch (err: any) {
      setActionError(err?.response?.data?.message || err?.message || "Failed to toggle status");
    }
  };

  const handleBatchStatus = async (userIds: string[], isActive: boolean) => {
    setActionError(null);
    setActionSuccess(null);
    await Promise.all(
      userIds.map((userId) => updateStatusMutation.mutateAsync({ userId, isActive })),
    );
    setActionSuccess(
      `Successfully ${isActive ? "activated" : "deactivated"} ${userIds.length} user accounts.`,
    );
  };

  const handleOpenPurgeModal = (u: SuperadminUserItem) => {
    setActionError(null);
    setActionSuccess(null);
    setConfirmPurgeEmail("");
    setPurgeModalUser(u);
  };

  const handleExecutePurge = async () => {
    if (!purgeModalUser) return;
    setActionError(null);

    try {
      await purgeUserMutation.mutateAsync({
        userId: purgeModalUser.id,
        confirmEmail: confirmPurgeEmail,
      });
      setActionSuccess(`Account for "${purgeModalUser.email}" was permanently purged.`);
      setPurgeModalUser(null);
      setConfirmPurgeEmail("");
    } catch (err: any) {
      setActionError(err?.response?.data?.message || err?.message || "Failed to purge user account");
    }
  };

  const users = data?.users || [];
  const pagination = data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>User &amp; Privileges Directory</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Assign platform roles, manage account lifecycles, and audit active users.
          </p>
        </div>
        <div className="text-xs font-mono text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 self-start sm:self-auto shadow-xs">
          {pagination.total} Total Registered Users
        </div>
      </div>

      {/* Global Alerts */}
      {actionSuccess && (
        <Alert
          variant="success"
          className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
        >
          <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-600 dark:text-emerald-400" />
          <span>{actionSuccess}</span>
        </Alert>
      )}

      {actionError && (
        <Alert
          variant="error"
          className="border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"
        >
          <AlertTriangle className="h-4 w-4 mr-2" />
          <span>{actionError}</span>
        </Alert>
      )}

      {/* Filters Bar */}
      <UsersFilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        roleFilter={roleFilter}
        onRoleFilterChange={(r) => {
          setRoleFilter(r);
          setPage(1);
        }}
        statusFilter={statusFilter}
        onStatusFilterChange={(s) => {
          setStatusFilter(s);
          setPage(1);
        }}
      />

      {/* Users Data Table */}
      <UsersTable
        users={users}
        isLoading={isLoading}
        currentOperatorId={currentOperator?.id}
        onOpenRoleModal={handleOpenRoleModal}
        onToggleStatus={handleToggleStatus}
        onOpenPurgeModal={handleOpenPurgeModal}
        onBatchStatusChange={handleBatchStatus}
        pagination={pagination}
        onPageChange={(newPage) => setPage(newPage)}
        isPlaceholderData={isPlaceholderData}
      />

      {/* Change Role Modal */}
      <RoleMutationModal
        user={roleModalUser}
        targetRole={targetRole}
        onTargetRoleChange={setTargetRole}
        isOpen={Boolean(roleModalUser)}
        onClose={() => setRoleModalUser(null)}
        onSubmit={handleExecuteRoleChange}
        isPending={updateRoleMutation.isPending}
        actionError={actionError}
      />

      {/* Purge User Modal */}
      <UserPurgeModal
        user={purgeModalUser}
        confirmEmail={confirmPurgeEmail}
        onConfirmEmailChange={setConfirmPurgeEmail}
        isOpen={Boolean(purgeModalUser)}
        onClose={() => setPurgeModalUser(null)}
        onSubmit={handleExecutePurge}
        isPending={purgeUserMutation.isPending}
        actionError={actionError}
      />
    </div>
  );
}
