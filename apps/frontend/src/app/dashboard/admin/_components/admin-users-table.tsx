"use client";

import React, { useState } from "react";
import { Search, X, Filter, Loader2, SlidersHorizontal } from "lucide-react";
import { PERMISSIONS } from "@starter/types";
import type { AdminUserListItem } from "@/lib/api/admin/admin.api";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SelectedUsersModal } from "@/components/ui/selected-users-modal";
import { useRowSelection } from "@/hooks/use-row-selection";
import { Pagination } from "@/components/ui/pagination";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmpty,
  TableSkeleton,
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Can } from "@/components/auth/can";
import { cn } from "@/lib/utils";

interface AdminUsersTableProps {
  users: AdminUserListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  isLoading: boolean;
  isFetching: boolean;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  roleFilter: string;
  onRoleFilterChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
  onPageChange: (newPage: number) => void;
  onPageSizeChange: (newPageSize: number) => void;
  currentUserId?: string;
  isActionPending: boolean;
  onToggleRole: (user: AdminUserListItem) => void;
  onToggleActive: (user: AdminUserListItem) => void;
  onBatchStatusChange?: (userIds: string[], isActive: boolean) => Promise<void>;
}

export function AdminUsersTable({
  users,
  pagination,
  isLoading,
  isFetching,
  searchTerm,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
  statusFilter,
  onStatusFilterChange,
  onResetFilters,
  hasActiveFilters,
  onPageChange,
  onPageSizeChange,
  currentUserId,
  isActionPending,
  onToggleRole,
  onToggleActive,
  onBatchStatusChange,
}: AdminUsersTableProps) {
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
  } = useRowSelection<AdminUserListItem>();

  const allVisibleSelected = isAllSelected(users);
  const partiallySelected = isPartiallySelected(users);

  const handleOpenSingleInModal = (item: AdminUserListItem) => {
    if (!isSelected(item.id)) {
      clearSelection();
      toggleSelect(item);
    }
    setIsSelectionModalOpen(true);
  };

  return (
    <>
      <Card className="bg-white dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800">
        <CardHeader className="border-b border-zinc-200 dark:border-zinc-800/80 pb-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base text-zinc-900 dark:text-white flex items-center gap-2">
                Platform Users
                {isFetching && !isLoading && (
                  <Loader2 className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400 animate-spin" />
                )}
              </CardTitle>
              <CardDescription className="text-xs text-zinc-500 dark:text-zinc-400">
                Server-side query across all accounts in the database.
              </CardDescription>
            </div>

            {/* Filter Toolbar */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Search Input */}
              <div className="relative w-full sm:w-60">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
                <input
                  type="text"
                  placeholder="Search name or email..."
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-lg pl-9 pr-8 py-1.5 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Role Dropdown */}
              <select
                value={roleFilter}
                onChange={(e) => onRoleFilterChange(e.target.value)}
                className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="all">All Roles</option>
                <option value="admin">Admins</option>
                <option value="member">Members</option>
              </select>

              {/* Status Dropdown */}
              <select
                value={statusFilter}
                onChange={(e) => onStatusFilterChange(e.target.value)}
                className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Deactivated</option>
              </select>

              {/* Reset Filters Button */}
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onResetFilters}
                  className="text-xs h-8 px-2.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                >
                  <X className="h-3 w-3 mr-1" /> Clear
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {/* Select All Checkbox */}
                  <TableHead className="w-12 px-3 text-center">
                    <Checkbox
                      checked={allVisibleSelected}
                      indeterminate={partiallySelected}
                      onChange={() => toggleSelectAll(users)}
                      aria-label="Select all users on this page"
                    />
                  </TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Verified</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableSkeleton columns={6} />
                ) : users.length === 0 ? (
                  <TableEmpty
                    colSpan={6}
                    icon={Filter}
                    title="No users match your query"
                    description="Try adjusting your search keywords, role filters, or clearing active filters."
                    action={
                      hasActiveFilters ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={onResetFilters}
                          className="text-xs mt-1"
                        >
                          Reset All Filters
                        </Button>
                      ) : undefined
                    }
                  />
                ) : (
                  users.map((item) => {
                    const isSelf = currentUserId === item.id;
                    const rowSelected = isSelected(item.id);

                    return (
                      <TableRow
                        key={item.id}
                        className={cn(
                          rowSelected &&
                            "bg-purple-50/60 dark:bg-purple-950/20 hover:bg-purple-50/80 dark:hover:bg-purple-950/30",
                        )}
                      >
                        {/* Checkbox cell */}
                        <TableCell className="w-12 px-3 text-center">
                          <Checkbox
                            checked={rowSelected}
                            onChange={() => toggleSelect(item)}
                            aria-label={`Select ${item.name}`}
                          />
                        </TableCell>

                        <TableCell>
                          <div className="font-medium text-zinc-900 dark:text-white flex items-center gap-2">
                            {item.name}
                            {isSelf && (
                              <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-700">
                                You
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono mt-0.5">
                            {item.email}
                          </div>
                        </TableCell>

                        <TableCell>
                          {item.role === "superadmin" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-purple-500/15 border border-purple-500/30 text-purple-700 dark:text-purple-300">
                              Superadmin
                            </span>
                          ) : item.role === "admin" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-400">
                              Admin
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300">
                              Member
                            </span>
                          )}
                        </TableCell>

                        <TableCell>
                          {item.isActive ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                              <span className="h-1 w-1 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" /> Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-400">
                              Deactivated
                            </span>
                          )}
                        </TableCell>

                        <TableCell>
                          {item.isEmailVerified ? (
                            <span className="text-emerald-600 dark:text-emerald-400 font-mono text-[11px]">Yes</span>
                          ) : (
                            <span className="text-amber-600 dark:text-amber-400 font-mono text-[11px]">No</span>
                          )}
                        </TableCell>

                        <TableCell className="text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {/* Inspect in Modal button */}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenSingleInModal(item)}
                              className="text-[11px] h-7 px-2 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-purple-500/10 hover:text-purple-600 dark:hover:text-purple-300"
                              title="Inspect in Modal"
                            >
                              <SlidersHorizontal className="h-3 w-3" />
                            </Button>

                            <Can permission={PERMISSIONS.USERS_WRITE}>
                              {item.role === "superadmin" ? (
                                <span className="text-[11px] font-mono text-purple-600 dark:text-purple-400 font-medium ml-1">
                                  Root Protected
                                </span>
                              ) : (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={isSelf || isActionPending}
                                    onClick={() => onToggleRole(item)}
                                    className="text-[11px] h-7 px-2"
                                  >
                                    {item.role === "admin" ? "Demote" : "Promote"}
                                  </Button>

                                  <Button
                                    variant={item.isActive ? "danger" : "secondary"}
                                    size="sm"
                                    disabled={isSelf || isActionPending}
                                    onClick={() => onToggleActive(item)}
                                    className="text-[11px] h-7 px-2"
                                  >
                                    {item.isActive ? "Deactivate" : "Activate"}
                                  </Button>
                                </>
                              )}
                            </Can>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* Dynamic Pagination Component */}
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            pageSize={pagination.limit}
            pageSizeOptions={[10, 20, 50]}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
            isLoading={isFetching}
            itemLabel="users"
          />
        </CardContent>
      </Card>

      {/* Floating Selection Dock */}
      {selectedCount > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 bg-zinc-900/95 dark:bg-zinc-950/95 backdrop-blur-md text-white px-5 py-2.5 rounded-full shadow-2xl border border-zinc-700/80 animate-in slide-in-from-bottom-5 duration-200">
          <span className="text-xs font-semibold text-zinc-200">
            {selectedCount} user{selectedCount > 1 ? "s" : ""} selected
          </span>
          <div className="h-3.5 w-px bg-zinc-700" />
          <Button
            size="sm"
            onClick={() => setIsSelectionModalOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs h-7 px-3.5 rounded-full cursor-pointer shadow-xs"
          >
            Manage Selection
          </Button>
          <button
            type="button"
            onClick={clearSelection}
            className="text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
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
        currentUserId={currentUserId}
      />
    </>
  );
}
