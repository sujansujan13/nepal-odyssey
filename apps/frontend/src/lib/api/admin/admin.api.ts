import { api } from "../client";
import type { ApiResponse, Role } from "@starter/types";

export interface AdminUserListItem {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  isEmailVerified: boolean;
  avatarUrl?: string;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface AdminUsersResponse {
  users: AdminUserListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AdminSystemStatsResponse {
  users: {
    total: number;
    active: number;
    inactive: number;
    unverified: number;
  };
  sessions: {
    active: number;
  };
  system: {
    uptimeSeconds: number;
    memoryRssMB: number;
    memoryHeapUsedMB: number;
    nodeVersion: string;
  };
}

export interface AdminUsersQueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  status?: string;
}

/**
 * Fetch paginated and filtered list of users for administration.
 * GET /api/admin/users
 */
export async function getAdminUsers(options: AdminUsersQueryOptions = {}) {
  const { page = 1, limit = 20, search, role, status } = options;
  const params = new URLSearchParams();
  params.set("page", page.toString());
  params.set("limit", limit.toString());
  if (search) params.set("search", search);
  if (role && role !== "all") params.set("role", role);
  if (status && status !== "all") params.set("status", status);

  const res = await api.get<ApiResponse<AdminUsersResponse>>(
    `/api/admin/users?${params.toString()}`,
  );
  return res.data;
}

/**
 * Update user status (isActive, role).
 * PATCH /api/admin/users/:id/status
 */
export async function updateAdminUserStatus(
  userId: string,
  data: { isActive?: boolean; role?: Role },
) {
  const res = await api.patch<ApiResponse<{ user: AdminUserListItem }>>(
    `/api/admin/users/${userId}/status`,
    data,
  );
  return res.data;
}

/**
 * Fetch administrative system and user stats.
 * GET /api/admin/system-stats
 */
export async function getAdminSystemStats() {
  const res = await api.get<ApiResponse<AdminSystemStatsResponse>>(
    "/api/admin/system-stats",
  );
  return res.data;
}
