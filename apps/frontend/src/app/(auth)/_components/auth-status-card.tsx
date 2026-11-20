import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AuthStatusCardProps {
  icon: React.ReactNode;
  iconVariant?: "emerald" | "rose" | "amber" | "zinc";
  title: string;
  description: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

const ICON_VARIANTS = {
  emerald: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
  rose: "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400",
  amber: "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400",
  zinc: "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700/80 text-zinc-700 dark:text-zinc-300",
};

export function AuthStatusCard({
  icon,
  iconVariant = "emerald",
  title,
  description,
  children,
  className,
}: AuthStatusCardProps) {
  return (
    <Card className={cn("text-center animate-in fade-in duration-300", className)}>
      <CardHeader>
        <div
          className={cn(
            "mx-auto h-12 w-12 rounded-2xl border flex items-center justify-center mb-2",
            ICON_VARIANTS[iconVariant],
          )}
        >
          {icon}
        </div>
        <CardTitle>{title}</CardTitle>
        <CardDescription className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {description}
        </CardDescription>
      </CardHeader>

      {children && <CardContent className="space-y-4 pt-1">{children}</CardContent>}
    </Card>
  );
}

