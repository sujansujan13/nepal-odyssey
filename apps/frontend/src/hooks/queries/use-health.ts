import { useQuery } from "@tanstack/react-query";
import { getSystemHealth } from "@/lib/api/health.api";
import type { SystemHealth } from "@starter/types";

/**
 * Query Key Factory for System Health
 */
export const healthKeys = {
  all: ["system-health"] as const,
};

/**
 * Hook to poll backend server and database health status.
 *
 * Features:
 * - 30s polling heartbeat (`refetchInterval: 30000`)
 * - Tab sleep (`refetchIntervalInBackground: false` saves bandwidth and battery when inactive)
 * - Immediate wake-up (`refetchOnWindowFocus: true` re-checks connection upon returning to tab)
 */
export function useSystemHealthQuery() {
  return useQuery<SystemHealth, Error>({
    queryKey: healthKeys.all,
    queryFn: getSystemHealth,
    refetchInterval: 1000 * 30,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}

