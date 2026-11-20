import React from "react";
import Link from "next/link";
import { Lock, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export function AdminPermissionDenied() {
  return (
    <div className="max-w-xl mx-auto py-12 px-4 text-center">
      <Card className="border-rose-200 dark:border-rose-900/40 bg-rose-50/50 dark:bg-rose-950/10">
        <CardHeader className="flex flex-col items-center pb-2">
          <div className="h-12 w-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400 mb-3">
            <Lock className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl text-zinc-900 dark:text-white">
            Access Denied (403)
          </CardTitle>
          <CardDescription className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm mt-1">
            You do not have permission to access the Administrative Console. Administrative privileges with{" "}
            <code className="text-rose-600 dark:text-rose-300 font-mono">users:read</code> are required.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 flex justify-center">
          <Link href="/dashboard">
            <Button variant="secondary" size="sm" className="gap-2 text-xs">
              <ArrowLeft className="h-3.5 w-3.5" /> Return to Dashboard
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
