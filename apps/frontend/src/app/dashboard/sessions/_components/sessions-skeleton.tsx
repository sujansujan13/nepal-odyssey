import React from "react";
import { Card, CardContent } from "@/components/ui/card";

export function SessionsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {[1, 2].map((i) => (
        <Card key={i} className="animate-pulse py-8">
          <CardContent className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
            <div className="space-y-2 flex-1">
              <div className="h-4 w-1/3 bg-zinc-200 dark:bg-zinc-800 rounded" />
              <div className="h-3 w-1/2 bg-zinc-200/60 dark:bg-zinc-800/60 rounded" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

