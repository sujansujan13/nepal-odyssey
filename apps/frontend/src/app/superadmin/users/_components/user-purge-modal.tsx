import React from "react";
import { AlertTriangle } from "lucide-react";
import type { SuperadminUserItem } from "@/lib/api/superadmin/superadmin.api";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";

interface UserPurgeModalProps {
  user: SuperadminUserItem | null;
  confirmEmail: string;
  onConfirmEmailChange: (value: string) => void;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  isPending: boolean;
  actionError: string | null;
}

export function UserPurgeModal({
  user,
  confirmEmail,
  onConfirmEmailChange,
  isOpen,
  onClose,
  onSubmit,
  isPending,
  actionError,
}: UserPurgeModalProps) {
  const isEmailMatched =
    Boolean(user) &&
    confirmEmail.trim().toLowerCase() === user?.email.toLowerCase();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Permanently Purge Account"
      description="This action is destructive and irreversible. All associated sessions, avatars, and data will be erased."
    >
      <div className="space-y-4 pt-2">
        {actionError && (
          <Alert variant="error" className="text-xs">
            {actionError}
          </Alert>
        )}

        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-700 dark:text-red-200 space-y-1.5">
          <div className="font-semibold flex items-center gap-1.5 text-red-600 dark:text-red-400">
            <AlertTriangle className="h-4 w-4" />
            <span>Hard Deletion Warning</span>
          </div>
          <p>
            You are about to permanently purge the account of{" "}
            <strong className="text-slate-900 dark:text-white underline">
              {user?.email}
            </strong>
            .
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-xs text-slate-600 dark:text-slate-300 block">
            To confirm deletion, type the target email address exactly:
          </label>
          <Input
            value={confirmEmail}
            onChange={(e) => onConfirmEmailChange(e.target.value)}
            placeholder={user?.email || "confirm email"}
            className="bg-white dark:bg-slate-950 border-red-500/40 text-slate-900 dark:text-white placeholder:text-slate-400 font-mono text-sm focus:border-red-500"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={onSubmit}
            disabled={!isEmailMatched || isPending}
            className="bg-red-600 hover:bg-red-500 text-white cursor-pointer"
          >
            {isPending ? "Purging..." : "Confirm & Purge Account"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
