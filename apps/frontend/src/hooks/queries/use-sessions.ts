import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSessions, revokeSession } from "@/lib/api/auth/sessions.api";
import { logoutAllDevices } from "@/lib/api/auth/auth.api";
import type { Session } from "@starter/types";

/**
 * Query Key Factory for Sessions
 * Provides centralized, type-safe cache keys.
 */
export const sessionsKeys = {
  all: ["sessions"] as const,
};

/**
 * Hook to fetch active device sessions with automatic caching.
 */
export function useSessionsQuery() {
  return useQuery<Session[], Error>({
    queryKey: sessionsKeys.all,
    queryFn: async () => {
      const res = await getSessions();
      return res.data?.sessions ?? [];
    },
  });
}

/**
 * Mutation hook to revoke a single session and invalidate the cache.
 */
export function useRevokeSessionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sessionId: string) => {
      return await revokeSession(sessionId);
    },
    onSuccess: () => {
      // Invalidate the sessions cache so the active list automatically refreshes
      queryClient.invalidateQueries({ queryKey: sessionsKeys.all });
    },
  });
}

/**
 * Mutation hook to terminate all sessions across all devices.
 */
export function useTerminateAllSessionsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      return await logoutAllDevices();
    },
    onSuccess: () => {
      // Clear entire query cache upon total account session termination
      queryClient.clear();
    },
  });
}

