import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { ListUsersQueryInput } from "@starter/validations";
import type { Role } from "@starter/types";
import {
  getSuperadminTelemetry,
  getSuperadminUsers,
  purgeSuperadminUser,
  updateSuperadminUserRole,
  updateSuperadminUserStatus,
} from "@/lib/api/superadmin/superadmin.api";

export const superadminKeys = {
  all: ["superadmin"] as const,
  users: (options?: Partial<ListUsersQueryInput>) =>
    [...superadminKeys.all, "users", options] as const,
  telemetry: () => [...superadminKeys.all, "telemetry"] as const,
};

/**
 * Hook to query paginated user directory.
 */
export function useSuperadminUsers(options: Partial<ListUsersQueryInput> = {}) {
  return useQuery({
    queryKey: superadminKeys.users(options),
    queryFn: () => getSuperadminUsers(options),
    placeholderData: (previousData) => previousData,
    staleTime: 1000 * 15, // 15s
  });
}

/**
 * Hook to query real-time platform telemetry (auto-refreshes every 10s).
 */
export function usePlatformTelemetry() {
  return useQuery({
    queryKey: superadminKeys.telemetry(),
    queryFn: () => getSuperadminTelemetry(),
    refetchInterval: 10000, // 10 seconds live poll
    staleTime: 5000,
  });
}

/**
 * Hook to mutate a user's role.
 */
export function useUpdateSuperadminUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: Role }) =>
      updateSuperadminUserRole(userId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: superadminKeys.all });
    },
  });
}

/**
 * Hook to toggle user account status.
 */
export function useUpdateSuperadminUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, isActive }: { userId: string; isActive: boolean }) =>
      updateSuperadminUserStatus(userId, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: superadminKeys.all });
    },
  });
}

/**
 * Hook to permanently purge a user account.
 */
export function usePurgeSuperadminUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, confirmEmail }: { userId: string; confirmEmail: string }) =>
      purgeSuperadminUser(userId, confirmEmail),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: superadminKeys.all });
    },
  });
}
