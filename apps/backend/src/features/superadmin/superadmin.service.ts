import mongoose from "mongoose";
import { ROLES, type Role, type PlatformTelemetryData } from "@starter/types";
import type { ListUsersQueryInput } from "@starter/validations";
import { User } from "../auth/models/user.model.js";
import { Session } from "../auth/models/session.model.js";
import { OAuthAccount } from "../auth/oauth/oauth-account.model.js";
import { ApiError } from "../../errors/api-error.js";
import { logger } from "../../config/logger.js";
import { storageService } from "../storage/storage.service.js";

interface OperatorContext {
  id: string;
  role: Role;
}

export class SuperadminService {
  /**
   * High-density directory search with pagination, role filtering, and status filtering.
   */
  async listAllUsers(query: ListUsersQueryInput) {
    const { page = 1, limit = 20, search, role, status } = query;
    const skip = (page - 1) * limit;

    const queryFilter: Record<string, unknown> = {};

    // 1. Text Search (Name or Email) with sanitized regex
    if (search && search.trim().length > 0) {
      const sanitized = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const searchRegex = new RegExp(sanitized, "i");
      queryFilter.$or = [{ name: searchRegex }, { email: searchRegex }];
    }

    // 2. Role Filter
    if (role && role !== "all") {
      queryFilter.role = role;
    }

    // 3. Status Filter
    if (status && status !== "all") {
      queryFilter.isActive = status === "active";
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
   * Mutates a user's role while strictly enforcing the 4 Security Laws:
   * - Law 1: Asymmetric Role Mutation (Only Superadmin can modify admin/superadmin roles)
   * - Law 2: Target Immunity (Operator cannot alter accounts with higher privileges)
   * - Law 3: Last Root Invariant (Cannot demote the last remaining active Superadmin)
   * - Law 4: Immediate Cascading Session Revocation (Revokes tokens on privilege change)
   */
  async changeUserRole(operator: OperatorContext, targetUserId: string, newRole: Role) {
    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      throw ApiError.badRequest("Invalid target user ID");
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      throw ApiError.notFound("Target user not found");
    }

    // Idempotent: If target already has the requested role, return early
    if (targetUser.role === newRole) {
      return {
        id: targetUser.id,
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role,
      };
    }

    // LAW 1: Asymmetric Role Mutation
    // Only a Superadmin can promote or demote to/from admin or superadmin
    if (operator.role !== ROLES.SUPERADMIN) {
      throw ApiError.forbidden("Access denied: Only a Superadmin can mutate administrative roles.");
    }

    // LAW 2 & LAW 3: Guarding Superadmin Invariants
    if (targetUser.role === ROLES.SUPERADMIN && newRole !== ROLES.SUPERADMIN) {
      // Demoting a Superadmin: Verify active Superadmin count > 1
      const activeSuperadmins = await User.countDocuments({
        role: ROLES.SUPERADMIN,
        isActive: true,
      });

      if (activeSuperadmins <= 1) {
        throw ApiError.badRequest(
          "Operation rejected: Cannot demote the last remaining active Superadmin account.",
        );
      }
    }

    const previousRole = targetUser.role;
    targetUser.role = newRole;
    await targetUser.save();

    // LAW 4: Immediate Cascading Session Revocation
    // Invalidate all active sessions so stale JWT claims cannot be used
    const sessionRevocation = await Session.updateMany(
      { userId: targetUser._id, isRevoked: false },
      { $set: { isRevoked: true, revokedAt: new Date() } },
    );

    logger.warn(
      {
        operatorId: operator.id,
        targetUserId: targetUser.id,
        previousRole,
        newRole,
        revokedSessionsCount: sessionRevocation.modifiedCount,
      },
      "Administrative role mutated by Superadmin; active sessions invalidated",
    );

    return {
      id: targetUser.id,
      name: targetUser.name,
      email: targetUser.email,
      role: targetUser.role,
    };
  }

  /**
   * Toggles account active status (activation/deactivation).
   * Enforces that the last active Superadmin cannot be deactivated.
   */
  async toggleUserStatus(operator: OperatorContext, targetUserId: string, isActive: boolean) {
    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      throw ApiError.badRequest("Invalid target user ID");
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      throw ApiError.notFound("Target user not found");
    }

    // Prevent deactivating own account
    if (operator.id === targetUserId && !isActive) {
      throw ApiError.badRequest("You cannot deactivate your own administrative account.");
    }

    // Enforce Last Superadmin Invariant
    if (targetUser.role === ROLES.SUPERADMIN && !isActive) {
      const activeSuperadmins = await User.countDocuments({
        role: ROLES.SUPERADMIN,
        isActive: true,
      });

      if (activeSuperadmins <= 1) {
        throw ApiError.badRequest(
          "Operation rejected: Cannot deactivate the last remaining active Superadmin.",
        );
      }
    }

    targetUser.isActive = isActive;
    await targetUser.save();

    if (!isActive) {
      // Invalidate all sessions immediately on deactivation
      await Session.updateMany(
        { userId: targetUser._id, isRevoked: false },
        { $set: { isRevoked: true, revokedAt: new Date() } },
      );
    }

    logger.info(
      { operatorId: operator.id, targetUserId: targetUser.id, isActive },
      "User status toggled by Superadmin",
    );

    return {
      id: targetUser.id,
      name: targetUser.name,
      email: targetUser.email,
      isActive: targetUser.isActive,
      role: targetUser.role,
    };
  }

  /**
   * Purges a user account permanently (Hard-Delete).
   * Double-confirmation: Requires matching `confirmEmail` to prevent accidental deletion.
   * Cleans up User, Sessions, OAuth bindings, and uploaded media files.
   */
  async purgeUser(operator: OperatorContext, targetUserId: string, confirmEmail: string) {
    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      throw ApiError.badRequest("Invalid target user ID");
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      throw ApiError.notFound("Target user not found");
    }

    // Operator cannot purge their own account
    if (operator.id === targetUserId) {
      throw ApiError.badRequest("You cannot purge your own logged-in account.");
    }

    // Double confirmation check
    if (confirmEmail.trim().toLowerCase() !== targetUser.email.toLowerCase()) {
      throw ApiError.badRequest("Confirmation email does not match the target account email.");
    }

    // Enforce Last Superadmin Invariant
    if (targetUser.role === ROLES.SUPERADMIN) {
      const activeSuperadmins = await User.countDocuments({
        role: ROLES.SUPERADMIN,
        isActive: true,
      });

      if (activeSuperadmins <= 1) {
        throw ApiError.badRequest(
          "Operation rejected: Cannot purge the last remaining active Superadmin account.",
        );
      }
    }

    // 1. Delete associated stored media files (e.g. avatar if uploaded locally/cloud)
    if (targetUser.avatarUrl && !targetUser.avatarUrl.startsWith("http")) {
      try {
        await storageService.delete(targetUser.avatarUrl);
      } catch (err) {
        logger.warn(
          { avatarUrl: targetUser.avatarUrl, err },
          "Failed to delete avatar during user purge (non-fatal)",
        );
      }
    }

    // 2. Cascade delete dependent documents
    await Promise.all([
      Session.deleteMany({ userId: targetUser._id }),
      OAuthAccount.deleteMany({ userId: targetUser._id }),
      User.findByIdAndDelete(targetUserId),
    ]);

    logger.warn(
      { operatorId: operator.id, purgedUserId: targetUserId, email: targetUser.email },
      "CRITICAL: User account permanently purged by Superadmin",
    );

    return { purgedUserId: targetUserId, email: targetUser.email };
  }

  /**
   * Aggregates real-time platform telemetry for the Superadmin command center.
   */
  async getPlatformTelemetry(): Promise<PlatformTelemetryData> {
    const memory = process.memoryUsage();

    const [
      totalUsers,
      superadmins,
      admins,
      members,
      activeUsers,
      inactiveUsers,
      activeSessions,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: ROLES.SUPERADMIN }),
      User.countDocuments({ role: ROLES.ADMIN }),
      User.countDocuments({ role: ROLES.MEMBER }),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: false }),
      Session.countDocuments({ isRevoked: false }),
    ]);

    return {
      users: {
        total: totalUsers,
        superadmins,
        admins,
        members,
        active: activeUsers,
        inactive: inactiveUsers,
      },
      sessions: {
        active: activeSessions,
      },
      system: {
        uptimeSeconds: Math.floor(process.uptime()),
        memoryRssMB: Math.round(memory.rss / 1024 / 1024),
        memoryHeapUsedMB: Math.round(memory.heapUsed / 1024 / 1024),
        memoryHeapTotalMB: Math.round(memory.heapTotal / 1024 / 1024),
        nodeVersion: process.version,
        platform: process.platform,
      },
    };
  }
}

export const superadminService = new SuperadminService();
