import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface AuthFooterLinkProps {
  prompt?: string;
  linkText: string;
  href: string;
  showBackArrow?: boolean;
}

export function AuthFooterLink({
  prompt,
  linkText,
  href,
  showBackArrow = false,
}: AuthFooterLinkProps) {
  if (showBackArrow) {
    return (
      <div className="text-center pt-2">
        <Link
          href={href}
          className="text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors inline-flex items-center justify-center gap-1.5"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {linkText}
        </Link>
      </div>
    );
  }

  return (
    <div className="text-center text-xs text-zinc-500 dark:text-zinc-400 pt-2">
      {prompt && <span>{prompt} </span>}
      <Link
        href={href}
        className="font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 underline underline-offset-4"
      >
        {linkText}
      </Link>
    </div>
  );
}

