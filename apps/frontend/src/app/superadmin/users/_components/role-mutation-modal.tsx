import React from "react";
import { AlertTriangle } from "lucide-react";
import type { Role } from "@starter/types";
import type { SuperadminUserItem } from "@/lib/api/superadmin/superadmin.api";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

interface RoleMutationModalProps {
  user: SuperadminUserItem | null;
  targetRole: Role;
  onTargetRoleChange: (role: Role) => void;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  isPending: boolean;
  actionError: string | null;
}

const ROLE_OPTIONS = [
  {
    role: "member" as Role,
    title: "Member (End-User)",
    desc: "Standard customer access. Can only view and edit personal resources.",
    badge: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300",
  },
  {
    role: "admin" as Role,
    title: "Operational Admin (Staff)",
    desc: "Moderation privileges. Can inspect users and metrics, but cannot modify other admins.",
    badge: "bg-sky-500/10 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-500/30 dark:border-sky-800",
  },
  {
    role: "superadmin" as Role,
    title: "Root Superadmin (Platform Owner)",
    desc: "Unrestricted platform authority. Promotes/demotes admins, purges accounts, and views telemetry.",
    badge: "bg-purple-500/10 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-500/30 dark:border-purple-800",
  },
];

export function RoleMutationModal({
  user,
  targetRole,
  onTargetRoleChange,
  isOpen,
  onClose,
  onSubmit,
  isPending,
  actionError,
}: RoleMutationModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Mutate Administrative Role"
      description={`Modify permissions and access scope for ${user?.name || "user"}.`}
    >
      <div className="space-y-4 pt-2">
        {actionError && (
          <Alert variant="error" className="text-xs">
            {actionError}
          </Alert>
        )}

        <div className="space-y-2">
          <label className="text-xs font-mono uppercase text-slate-500 dark:text-slate-400">
            Select Target Role Tier
          </label>
          <div className="grid grid-cols-1 gap-2.5">
            {ROLE_OPTIONS.map((opt) => (
              <label
                key={opt.role}
                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                  targetRole === opt.role
                    ? "border-purple-500 bg-purple-500/10 dark:bg-purple-950/20 ring-1 ring-purple-500/50"
                    : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900/60"
                }`}
              >
                <input
                  type="radio"
                  name="roleSelection"
                  checked={targetRole === opt.role}
                  onChange={() => onTargetRoleChange(opt.role)}
                  className="mt-1 text-purple-600 focus:ring-purple-500 cursor-pointer"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {opt.title}
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${opt.badge}`}>
                      {opt.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {opt.desc}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Role Change Security Warning */}
        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200/90 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p>
            <strong>Security Protocol (Law 4):</strong> Changing a user&apos;s role will instantly invalidate all their active device sessions, requiring them to re-login to obtain updated cryptographic claims.
          </p>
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
            disabled={isPending}
            className="bg-purple-600 hover:bg-purple-500 text-white cursor-pointer"
          >
            {isPending ? "Updating..." : "Save Role Change"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
