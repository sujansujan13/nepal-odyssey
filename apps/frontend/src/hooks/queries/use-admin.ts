import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Role } from "@starter/types";
import {
  getAdminUsers,
  updateAdminUserStatus,
  getAdminSystemStats,
  type AdminUsersQueryOptions,
} from "@/lib/api/admin/admin.api";

export const adminKeys = {
  all: ["admin"] as const,
  users: (options?: AdminUsersQueryOptions) =>
    [...adminKeys.all, "users", options] as const,
  stats: () => [...adminKeys.all, "stats"] as const,
};

export function useAdminUsers(options: AdminUsersQueryOptions = {}) {
  return useQuery({
    queryKey: adminKeys.users(options),
    queryFn: () => getAdminUsers(options),
    placeholderData: (previousData) => previousData,
    staleTime: 1000 * 30, // 30s
  });
}

export function useAdminSystemStats() {
  return useQuery({
    queryKey: adminKeys.stats(),
    queryFn: () => getAdminSystemStats(),
    refetchInterval: 10000, // Refresh every 10s
  });
}

export function useUpdateUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      data,
    }: {
      userId: string;
      data: { isActive?: boolean; role?: Role };
    }) => updateAdminUserStatus(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}
