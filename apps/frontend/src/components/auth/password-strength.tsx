"use client";

import React, { useMemo } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface PasswordStrengthProps {
  password?: string;
}

interface Requirement {
  label: string;
  met: boolean;
}

export function PasswordStrength({ password = "" }: PasswordStrengthProps) {
  const requirements: Requirement[] = useMemo(() => {
    return [
      {
        label: "At least 8 characters",
        met: password.length >= 8,
      },
      {
        label: "At least one uppercase letter (A-Z)",
        met: /[A-Z]/.test(password),
      },
      {
        label: "At least one lowercase letter (a-z)",
        met: /[a-z]/.test(password),
      },
      {
        label: "At least one number (0-9)",
        met: /[0-9]/.test(password),
      },
      {
        label: "At least one special character (!@#$)",
        met: /[^A-Za-z0-9]/.test(password),
      },
    ];
  }, [password]);

  const metCount = requirements.filter((r) => r.met).length;
  const isByteLimitExceeded = new TextEncoder().encode(password).length > 72;

  // Percentage for progress bar (0 to 100)
  const strengthPercentage = Math.round((metCount / requirements.length) * 100);

  const getStrengthLabel = () => {
    if (!password) return "";
    if (isByteLimitExceeded) return "Exceeds 72 byte limit";
    if (metCount <= 2) return "Weak";
    if (metCount <= 4) return "Fair";
    return "Strong";
  };

  const getBarColor = () => {
    if (isByteLimitExceeded) return "bg-rose-500";
    if (metCount <= 2) return "bg-rose-500";
    if (metCount <= 4) return "bg-amber-500";
    return "bg-emerald-500";
  };

  if (!password) return null;

  return (
    <div className="space-y-2 pt-1 text-left animate-in fade-in">
      {/* Progress Bar & Label */}
      <div className="flex items-center justify-between text-xs">
        <span className="text-zinc-500 dark:text-zinc-400">Password strength:</span>
        <span
          className={cn(
            "font-semibold",
            metCount <= 2 ? "text-rose-600 dark:text-rose-400" : metCount <= 4 ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400",
          )}
        >
          {getStrengthLabel()}
        </span>
      </div>

      <div className="h-1.5 w-full bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
        <div
          className={cn("h-full transition-all duration-300", getBarColor())}
          style={{ width: `${strengthPercentage}%` }}
        />
      </div>

      {/* Checklist */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-xs">
        {requirements.map((req) => (
          <div
            key={req.label}
            className={cn(
              "flex items-center gap-1.5 transition-colors",
              req.met ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400 dark:text-zinc-500",
            )}
          >
            {req.met ? (
              <Check className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <X className="h-3.5 w-3.5 shrink-0 opacity-50" />
            )}
            <span className="leading-tight">{req.label}</span>
          </div>
        ))}
      </div>

      {isByteLimitExceeded && (
        <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
          ⚠️ Password exceeds 72 UTF-8 bytes (Bcrypt safety limitation).
        </p>
      )}
    </div>
  );
}

