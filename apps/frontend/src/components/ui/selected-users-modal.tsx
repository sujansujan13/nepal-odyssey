"use client";

import React, { useState } from "react";
import {
  Users,
  User as UserIcon,
  X,
  Download,
  CheckCircle2,
  XCircle,
  FileSpreadsheet,
  FileCode,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import type { Role } from "@starter/types";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export interface SelectedUserSummaryItem {
  id: string;
  name: string;
  email: string;
  role: Role | string;
  isActive: boolean;
  isEmailVerified?: boolean;
  createdAt?: string;
}

interface SelectedUsersModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedUsers: SelectedUserSummaryItem[];
  onRemoveUser: (id: string) => void;
  onClearSelection: () => void;
  onBatchStatusChange?: (userIds: string[], isActive: boolean) => Promise<void>;
  currentUserId?: string;
  title?: string;
}

export function SelectedUsersModal({
  isOpen,
  onClose,
  selectedUsers,
  onRemoveUser,
  onClearSelection,
  onBatchStatusChange,
  currentUserId,
  title,
}: SelectedUsersModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  const count = selectedUsers.length;
  const isSingle = count === 1;

  // Compute breakdown stats
  const activeCount = selectedUsers.filter((u) => u.isActive).length;
  const inactiveCount = count - activeCount;

  // Filter out current user from batch deactivation for safety
  const eligibleForDeactivation = selectedUsers
    .filter((u) => u.id !== currentUserId && u.isActive)
    .map((u) => u.id);

  const eligibleForActivation = selectedUsers
    .filter((u) => !u.isActive)
    .map((u) => u.id);

  const handleStatusUpdate = async (makeActive: boolean) => {
    if (!onBatchStatusChange) return;
    const targetIds = makeActive ? eligibleForActivation : eligibleForDeactivation;

    if (targetIds.length === 0) {
      setFeedbackError(
        makeActive
          ? "All selected users are already active."
          : "No selected users can be deactivated (or you selected your own account).",
      );
      return;
    }

    setFeedbackError(null);
    setFeedbackSuccess(null);
    setIsProcessing(true);

    try {
      await onBatchStatusChange(targetIds, makeActive);
      setFeedbackSuccess(
        `Successfully ${makeActive ? "activated" : "deactivated"} ${targetIds.length} user${
          targetIds.length > 1 ? "s" : ""
        }.`,
      );
    } catch (err: any) {
      setFeedbackError(
        err?.response?.data?.message || err?.message || "Failed to update user statuses.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExportCSV = () => {
    if (count === 0) return;
    const headers = ["ID", "Name", "Email", "Role", "Status", "Verified", "CreatedAt"];
    const rows = selectedUsers.map((u) => [
      `"${u.id}"`,
      `"${u.name?.replace(/"/g, '""') || ""}"`,
      `"${u.email}"`,
      `"${u.role}"`,
      `"${u.isActive ? "Active" : "Deactivated"}"`,
      `"${u.isEmailVerified ? "Yes" : "No"}"`,
      `"${u.createdAt || ""}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `users-export-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    if (count === 0) return;
    const dataStr = JSON.stringify(selectedUsers, null, 2);
    const blob = new Blob([dataStr], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `users-export-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="lg"
      title={
        title || (isSingle ? `Selected User: ${selectedUsers[0]?.name || "1 User"}` : `Manage Selected Users (${count})`)
      }
      description={
        isSingle
          ? "Inspect properties and perform direct operational actions for the selected account."
          : `Perform batch administrative actions or export data for ${count} selected accounts.`
      }
    >
      <div className="space-y-5 pt-1">
        {feedbackSuccess && (
          <Alert variant="success" className="text-xs">
            <CheckCircle2 className="h-4 w-4 mr-2" />
            <span>{feedbackSuccess}</span>
          </Alert>
        )}

        {feedbackError && (
          <Alert variant="error" className="text-xs">
            <AlertTriangle className="h-4 w-4 mr-2" />
            <span>{feedbackError}</span>
          </Alert>
        )}

        {/* Quick summary chips */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {count} {isSingle ? "User" : "Users"} in Selection
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
              {activeCount} active
            </span>
            <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/30">
              {inactiveCount} inactive
            </span>
          </div>
        </div>

        {/* Scrollable list of selected users */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-500 uppercase tracking-wider">
            <span>Selected Accounts</span>
            <button
              type="button"
              onClick={onClearSelection}
              className="text-purple-600 dark:text-purple-400 hover:underline capitalize font-sans text-xs cursor-pointer"
            >
              Clear all
            </button>
          </div>

          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 divide-y divide-zinc-100 dark:divide-zinc-800/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-2 bg-white dark:bg-zinc-900/60">
            {selectedUsers.length === 0 ? (
              <div className="text-center py-6 text-zinc-400 text-xs">No users selected.</div>
            ) : (
              selectedUsers.map((u) => {
                const isSelf = u.id === currentUserId;
                return (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-3 pt-1.5 pb-1 px-2 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-7 w-7 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-700 dark:text-purple-300 font-bold text-xs flex items-center justify-center shrink-0">
                        {u.name ? u.name[0]?.toUpperCase() : "U"}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate flex items-center gap-1.5">
                          <span>{u.name}</span>
                          {isSelf && (
                            <span className="text-[9px] font-mono bg-purple-500/10 text-purple-700 dark:text-purple-300 px-1 py-0.2 rounded border border-purple-500/30">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono truncate">
                          {u.email}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                        {u.role}
                      </span>
                      <span
                        className={`h-2 w-2 rounded-full ${
                          u.isActive ? "bg-emerald-500" : "bg-rose-500"
                        }`}
                        title={u.isActive ? "Active" : "Deactivated"}
                      />
                      <button
                        type="button"
                        onClick={() => onRemoveUser(u.id)}
                        className="p-1 rounded-md text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                        title="Remove from selection"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Batch Status Actions */}
            {onBatchStatusChange && count > 0 && (
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleStatusUpdate(true)}
                  disabled={isProcessing || eligibleForActivation.length === 0}
                  className="text-xs h-8 border-emerald-500/30 hover:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                >
                  {isProcessing ? (
                    <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-emerald-600" />
                  )}
                  <span>Activate ({eligibleForActivation.length})</span>
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleStatusUpdate(false)}
                  disabled={isProcessing || eligibleForDeactivation.length === 0}
                  className="text-xs h-8 border-rose-500/30 hover:bg-rose-500/10 text-rose-700 dark:text-rose-300"
                >
                  {isProcessing ? (
                    <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 mr-1.5 text-rose-600" />
                  )}
                  <span>Deactivate ({eligibleForDeactivation.length})</span>
                </Button>
              </div>
            )}

            {/* Export actions */}
            <div className="flex items-center gap-1.5 ml-auto">
              <Button
                size="sm"
                variant="outline"
                onClick={handleExportCSV}
                disabled={count === 0}
                className="text-xs h-8 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                title="Download selected as CSV"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 mr-1.5 text-emerald-600 dark:text-emerald-400" />
                <span>Export CSV</span>
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={handleExportJSON}
                disabled={count === 0}
                className="text-xs h-8 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                title="Download selected as JSON"
              >
                <FileCode className="h-3.5 w-3.5 mr-1.5 text-blue-600 dark:text-blue-400" />
                <span>JSON</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
          >
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}
