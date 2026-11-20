"use client";

import React, { useState } from "react";
import {
  Shield,
  ShieldAlert,
  User as UserIcon,
  Trash2,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";
import type { SuperadminUserItem } from "@/lib/api/superadmin/superadmin.api";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SelectedUsersModal } from "@/components/ui/selected-users-modal";
import { useRowSelection } from "@/hooks/use-row-selection";
import {
  TableContainer,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableSkeleton,
  TableEmpty,
} from "@/components/ui/table";
import { Pagination } from "@/components/ui/pagination";
import { cn } from "@/lib/utils";

interface UsersTableProps {
  users: SuperadminUserItem[];
  isLoading: boolean;
  currentOperatorId?: string;
  onOpenRoleModal: (user: SuperadminUserItem) => void;
  onToggleStatus: (user: SuperadminUserItem) => void;
  onOpenPurgeModal: (user: SuperadminUserItem) => void;
  onBatchStatusChange?: (userIds: string[], isActive: boolean) => Promise<void>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  onPageChange: (newPage: number) => void;
  isPlaceholderData?: boolean;
}

export function UsersTable({
  users,
  isLoading,
  currentOperatorId,
  onOpenRoleModal,
  onToggleStatus,
  onOpenPurgeModal,
  onBatchStatusChange,
  pagination,
  onPageChange,
  isPlaceholderData,
}: UsersTableProps) {
  const [isSelectionModalOpen, setIsSelectionModalOpen] = useState(false);

  const {
    selectedItems,
    selectedCount,
    isSelected,
    toggleSelect,
    removeSelection,
    toggleSelectAll,
    isAllSelected,
    isPartiallySelected,
    clearSelection,
  } = useRowSelection<SuperadminUserItem>();

  const allVisibleSelected = isAllSelected(users);
  const partiallySelected = isPartiallySelected(users);

  const handleOpenSingleInModal = (u: SuperadminUserItem) => {
    // If not already selected, select only this user and open modal
    if (!isSelected(u.id)) {
      clearSelection();
      toggleSelect(u);
    }
    setIsSelectionModalOpen(true);
  };

  return (
    <>
      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              {/* Checkbox column */}
              <TableHead className="w-12 px-3 text-center">
                <Checkbox
                  checked={allVisibleSelected}
                  indeterminate={partiallySelected}
                  onChange={() => toggleSelectAll(users)}
                  aria-label="Select all accounts on this page"
                />
              </TableHead>
              <TableHead>User</TableHead>
              <TableHead>Role &amp; Tier</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton columns={6} />
            ) : users.length === 0 ? (
              <TableEmpty
                colSpan={6}
                title="No accounts found"
                description="No user accounts match your current search and filter criteria."
              />
            ) : (
              users.map((u) => {
                const isCurrentLoggedUser = u.id === currentOperatorId;
                const isSuperadmin = u.role === "superadmin";
                const isAdmin = u.role === "admin";
                const rowSelected = isSelected(u.id);

                return (
                  <TableRow
                    key={u.id}
                    className={cn(
                      rowSelected &&
                        "bg-purple-50/60 dark:bg-purple-950/20 hover:bg-purple-50/80 dark:hover:bg-purple-950/30",
                    )}
                  >
                    {/* Checkbox */}
                    <TableCell className="w-12 px-3 text-center">
                      <Checkbox
                        checked={rowSelected}
                        onChange={() => toggleSelect(u)}
                        aria-label={`Select ${u.name}`}
                      />
                    </TableCell>

                    {/* User Info */}
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 border ${
                            isSuperadmin
                              ? "bg-purple-500/10 dark:bg-purple-950/80 border-purple-500/50 text-purple-700 dark:text-purple-300 shadow-xs"
                              : isAdmin
                                ? "bg-sky-500/10 dark:bg-sky-950/80 border-sky-500/40 text-sky-700 dark:text-sky-300"
                                : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {u.name ? u.name[0]?.toUpperCase() : "U"}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                            <span>{u.name}</span>
                            {isCurrentLoggedUser && (
                              <span className="text-[10px] font-mono bg-purple-500/10 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-500/30 dark:border-purple-800 px-1.5 py-0.2 rounded">
                                YOU
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                            <span>{u.email}</span>
                            {u.isEmailVerified ? (
                              <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                            ) : (
                              <span className="text-[10px] text-amber-600 dark:text-amber-500 font-sans">
                                unverified
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    {/* Role Pill */}
                    <TableCell>
                      {isSuperadmin ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-purple-500/10 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-500/30 dark:border-purple-700/80 shadow-xs">
                          <ShieldAlert className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
                          SUPERADMIN
                        </span>
                      ) : isAdmin ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-sky-500/10 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-500/30 dark:border-sky-800">
                          <Shield className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                          ADMIN
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                          <UserIcon className="h-3 w-3 text-slate-500 dark:text-slate-400" />
                          MEMBER
                        </span>
                      )}
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          u.isActive
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            u.isActive ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
                          }`}
                        />
                        {u.isActive ? "Active" : "Deactivated"}
                      </span>
                    </TableCell>

                    {/* Created At */}
                    <TableCell className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Manage Single in Modal */}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenSingleInModal(u)}
                          className="text-xs border-slate-200 dark:border-slate-800 hover:bg-purple-500/10 hover:text-purple-600 dark:hover:text-purple-300 text-slate-600 dark:text-slate-300 h-8 px-2 cursor-pointer"
                          title="Inspect in Modal"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                        </Button>

                        {/* Change Role Button */}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onOpenRoleModal(u)}
                          className="text-xs border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 h-8 cursor-pointer"
                        >
                          <span>Role</span>
                        </Button>

                        {/* Toggle Active Button */}
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isCurrentLoggedUser && u.isActive}
                          onClick={() => onToggleStatus(u)}
                          className={`text-xs border-slate-200 dark:border-slate-800 h-8 cursor-pointer ${
                            u.isActive
                              ? "hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300 text-slate-600 dark:text-slate-400"
                              : "hover:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          {u.isActive ? "Deactivate" : "Activate"}
                        </Button>

                        {/* Purge Account Button */}
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isCurrentLoggedUser}
                          onClick={() => onOpenPurgeModal(u)}
                          className="text-xs border-slate-200 dark:border-slate-800 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-600 dark:hover:text-red-400 text-slate-400 h-8 px-2 cursor-pointer"
                          title={isCurrentLoggedUser ? "Cannot purge own account" : "Purge user"}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        {/* Dynamic Pagination Bar */}
        <div className="border-t border-slate-200 dark:border-slate-800 p-4">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            pageSize={pagination.limit}
            onPageChange={onPageChange}
            isLoading={isPlaceholderData}
            itemLabel="users"
          />
        </div>
      </TableContainer>

      {/* Contextual Floating Selection Dock */}
      {selectedCount > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md text-white px-5 py-2.5 rounded-full shadow-2xl border border-slate-700/80 animate-in slide-in-from-bottom-5 duration-200">
          <span className="text-xs font-semibold text-slate-200">
            {selectedCount} user{selectedCount > 1 ? "s" : ""} selected
          </span>
          <div className="h-3.5 w-px bg-slate-700" />
          <Button
            size="sm"
            onClick={() => setIsSelectionModalOpen(true)}
            className="bg-purple-600 hover:bg-purple-500 text-white text-xs h-7 px-3.5 rounded-full cursor-pointer shadow-xs"
          >
            Manage Selection
          </Button>
          <button
            type="button"
            onClick={clearSelection}
            className="text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            Deselect
          </button>
        </div>
      )}

      {/* Universal Selected Users Modal */}
      <SelectedUsersModal
        isOpen={isSelectionModalOpen}
        onClose={() => setIsSelectionModalOpen(false)}
        selectedUsers={selectedItems}
        onRemoveUser={removeSelection}
        onClearSelection={clearSelection}
        onBatchStatusChange={onBatchStatusChange}
        currentUserId={currentOperatorId}
      />
    </>
  );
}
