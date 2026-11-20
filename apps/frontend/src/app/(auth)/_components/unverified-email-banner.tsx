import React from "react";
import { Button } from "@/components/ui/button";

interface UnverifiedEmailBannerProps {
  onResend: () => void;
  isResending: boolean;
  resendStatus: string | null;
}

export function UnverifiedEmailBanner({
  onResend,
  isResending,
  resendStatus,
}: UnverifiedEmailBannerProps) {
  return (
    <div className="pt-1.5 space-y-1.5 border-t border-rose-500/20 mt-1">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onResend}
        isLoading={isResending}
        className="w-full text-xs"
      >
        Resend Verification Email
      </Button>
      {resendStatus && (
        <p className="text-xs text-emerald-400 font-medium text-center">
          {resendStatus}
        </p>
      )}
    </div>
  );
}

