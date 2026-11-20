import { api } from "../client";
import type { ApiResponse, PlatformTelemetryData, Role } from "@starter/types";
import type { ListUsersQueryInput } from "@starter/validations";

export interface SuperadminUserItem {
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

export interface SuperadminUsersResponse {
  users: SuperadminUserItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Fetch paginated & filtered user directory for Superadmin control plane.
 * GET /api/superadmin/users
 */
export async function getSuperadminUsers(
  options: Partial<ListUsersQueryInput> = {},
): Promise<SuperadminUsersResponse> {
  const { page = 1, limit = 20, search, role, status } = options;
  const params = new URLSearchParams();

  params.set("page", page.toString());
  params.set("limit", limit.toString());
  if (search && search.trim()) params.set("search", search.trim());
  if (role && role !== "all") params.set("role", role);
  if (status && status !== "all") params.set("status", status);

  const res = await api.get<ApiResponse<SuperadminUsersResponse>>(
    `/api/superadmin/users?${params.toString()}`,
  );
  return res.data.data;
}

/**
 * Mutates user role (Promote / Demote).
 * PATCH /api/superadmin/users/:id/role
 */
export async function updateSuperadminUserRole(
  userId: string,
  role: Role,
): Promise<{ id: string; name: string; email: string; role: Role }> {
  const res = await api.patch<
    ApiResponse<{ id: string; name: string; email: string; role: Role }>
  >(`/api/superadmin/users/${userId}/role`, { role });
  return res.data.data;
}

/**
 * Toggles account active status.
 * PATCH /api/superadmin/users/:id/status
 */
export async function updateSuperadminUserStatus(
  userId: string,
  isActive: boolean,
): Promise<{ id: string; name: string; email: string; isActive: boolean; role: Role }> {
  const res = await api.patch<
    ApiResponse<{ id: string; name: string; email: string; isActive: boolean; role: Role }>
  >(`/api/superadmin/users/${userId}/status`, { isActive });
  return res.data.data;
}

/**
 * Permanently purges user account with double-confirmation email check.
 * DELETE /api/superadmin/users/:id
 */
export async function purgeSuperadminUser(
  userId: string,
  confirmEmail: string,
): Promise<{ purgedUserId: string; email: string }> {
  const res = await api.delete<ApiResponse<{ purgedUserId: string; email: string }>>(
    `/api/superadmin/users/${userId}`,
    { data: { confirmEmail } },
  );
  return res.data.data;
}

/**
 * Fetches real-time platform telemetry metrics.
 * GET /api/superadmin/telemetry
 */
export async function getSuperadminTelemetry(): Promise<PlatformTelemetryData> {
  const res = await api.get<ApiResponse<PlatformTelemetryData>>(
    "/api/superadmin/telemetry",
  );
  return res.data.data;
}
