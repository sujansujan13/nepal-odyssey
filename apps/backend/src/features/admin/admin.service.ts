import { ROLES, type Role } from "@starter/types";
import { User } from "../auth/models/user.model.js";
import { Session } from "../auth/models/session.model.js";
import { ApiError } from "../../errors/api-error.js";
import { logger } from "../../config/logger.js";

export interface OperatorContext {
  id: string;
  role: Role;
}

export interface ListUsersQuery {
  page?: number | string;
  limit?: number | string;
  search?: string;
  role?: string;
  status?: string;
}

export interface UpdateUserStatusInput {
  isActive?: boolean;
  role?: Role;
}

export class AdminService {
  /**
   * List users for administrative auditing.
   * Enforces stealth isolation: standard admins cannot query or view Superadmin accounts.
   */
  async listUsers(query: ListUsersQuery, operator: OperatorContext) {
    const rawPage = typeof query.page === "string" ? parseInt(query.page, 10) : query.page;
    const rawLimit = typeof query.limit === "string" ? parseInt(query.limit, 10) : query.limit;

    const page = Math.max(1, rawPage || 1);
    const limit = Math.min(100, Math.max(1, rawLimit || 20));
    const skip = (page - 1) * limit;

    const search = query.search?.trim() || "";
    const role = query.role?.trim() || "";
    const status = query.status?.trim() || "";

    const queryFilter: Record<string, any> = {};

    // 1. Full-text search across user name and email with safe regex escaping (guards against ReDoS)
    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      queryFilter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { email: { $regex: safeSearch, $options: "i" } },
      ];
    }

    // 2. Role Filter
    if (role && role !== "all") {
      queryFilter.role = role;
    }

    // STEALTH ISOLATION: Operational admins CANNOT view or query Superadmin accounts
    if (operator.role !== ROLES.SUPERADMIN) {
      if (queryFilter.role === ROLES.SUPERADMIN) {
        // If an admin specifically requests superadmin, return zero results
        queryFilter.role = "__BLOCKED__";
      } else if (!queryFilter.role) {
        // Exclude all superadmins from the general listing
        queryFilter.role = { $ne: ROLES.SUPERADMIN };
      }
    }

    // 3. Status Filter (active vs deactivated)
    if (status === "active") {
      queryFilter.isActive = true;
    } else if (status === "inactive") {
      queryFilter.isActive = false;
    }

    const [users, total] = await Promise.all([
      User.find(queryFilter)
        .select("-passwordHash")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(queryFilter),
    ]);

    const formattedUsers = users.map((u) => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      isEmailVerified: u.isEmailVerified,
      avatarUrl: u.avatarUrl,
      createdAt: u.createdAt,
      lastLoginAt: u.lastLoginAt,
    }));

    return {
      users: formattedUsers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Update user status (isActive, role).
   * Enforces security invariants:
   * - Operational admins cannot detect Superadmins (Stealth Defense)
   * - Cannot escalate to Superadmin role from standard console
   * - Cannot deactivate or alter own administrative account
   * - Revokes active sessions on deactivation
   */
  async updateUserStatus(
    targetUserId: string,
    input: UpdateUserStatusInput,
    operator: OperatorContext,
  ) {
    const { isActive, role } = input;

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      throw ApiError.notFound("User not found");
    }

    // STEALTH DEFENSE: Operational admins cannot even detect whether a Superadmin exists
    if (targetUser.role === ROLES.SUPERADMIN && operator.role !== ROLES.SUPERADMIN) {
      throw ApiError.notFound("User not found");
    }

    // Guard: Standard admin console CANNOT grant Superadmin role
    if (role === ROLES.SUPERADMIN) {
      throw ApiError.forbidden(
        "Superadmin privileges can only be granted from the Root Control Plane.",
      );
    }

    // Guard: Prevent an admin from deactivating or demoting their own account
    if (operator.id === targetUserId) {
      if (isActive === false) {
        throw ApiError.badRequest("You cannot deactivate your own administrative account");
      }
      if (role && role !== targetUser.role) {
        throw ApiError.badRequest("You cannot alter your own administrative role from this console");
      }
    }

    if (typeof isActive === "boolean") {
      targetUser.isActive = isActive;
    }
    if (role) {
      targetUser.role = role;
    }

    await targetUser.save();

    // Security: If account was deactivated, revoke all its active sessions immediately
    if (isActive === false) {
      await Session.updateMany(
        { userId: targetUserId, isRevoked: false },
        { $set: { isRevoked: true, revokedAt: new Date() } },
      );
      logger.info(
        { targetUserId, adminId: operator.id },
        "Account deactivated by admin; all active sessions revoked",
      );
    }

    return {
      id: targetUser.id,
      name: targetUser.name,
      email: targetUser.email,
      role: targetUser.role,
      isActive: targetUser.isActive,
    };
  }

  /**
   * Retrieve system-level statistics: user counts, active sessions, process telemetry.
   */
  async getSystemStats() {
    const [totalUsers, activeUsers, unverifiedUsers, activeSessions] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ isActive: true }),
        User.countDocuments({ isEmailVerified: false }),
        Session.countDocuments({ isRevoked: false, expiresAt: { $gt: new Date() } }),
      ]);

    const memoryUsage = process.memoryUsage();

    return {
      users: {
        total: totalUsers,
        active: activeUsers,
        inactive: totalUsers - activeUsers,
        unverified: unverifiedUsers,
      },
      sessions: {
        active: activeSessions,
      },
      system: {
        uptimeSeconds: Math.floor(process.uptime()),
        memoryRssMB: Math.round(memoryUsage.rss / 1024 / 1024),
        memoryHeapUsedMB: Math.round(memoryUsage.heapUsed / 1024 / 1024),
        nodeVersion: process.version,
      },
    };
  }
}

export const adminService = new AdminService();
