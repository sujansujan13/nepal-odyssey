import type { Request, Response, NextFunction } from "express";
import {
  type Permission,
  type Role,
  hasPermission,
} from "@starter/types";
import { ApiError } from "../errors/api-error.js";
import { logger } from "../config/logger.js";

/**
 * Express middleware that enforces granular permissions.
 *
 * Rules:
 * 1. User must be authenticated (`req.user` exists).
 * 2. User account must be active (`req.user.isActive === true`).
 * 3. User's role must possess all required permissions according to ROLE_PERMISSIONS matrix.
 *
 * Usage:
 *   router.delete("/users/:id", requireAuth, requirePermission("users:delete"), handler);
 */
export function requirePermission(...permissions: Permission[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized("Authentication required"));
    }

    if (!req.user.isActive) {
      return next(
        ApiError.forbidden(
          "Your account has been deactivated. Please contact support.",
        ),
      );
    }

    const role = (req.role || req.user.role) as Role;

    const hasAll = permissions.every((perm) => hasPermission(role, perm));

    if (!hasAll) {
      logger.warn(
        {
          userId: req.user.id,
          role,
          requiredPermissions: permissions,
          path: req.originalUrl,
          method: req.method,
          ip: req.ip,
        },
        "Permission denied: User lacks required permissions",
      );

      return next(
        ApiError.forbidden("You do not have permission to perform this action"),
      );
    }

    next();
  };
}

/**
 * Express middleware that restricts routes to specific roles (coarse-grained access).
 *
 * Usage:
 *   router.get("/admin/console", requireAuth, requireRole("admin"), handler);
 */
export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized("Authentication required"));
    }

    if (!req.user.isActive) {
      return next(
        ApiError.forbidden(
          "Your account has been deactivated. Please contact support.",
        ),
      );
    }

    const role = (req.role || req.user.role) as Role;

    if (!roles.includes(role)) {
      logger.warn(
        {
          userId: req.user.id,
          role,
          allowedRoles: roles,
          path: req.originalUrl,
          method: req.method,
          ip: req.ip,
        },
        "Role authorization failed: User role not permitted",
      );

      return next(
        ApiError.forbidden("Access restricted to authorized roles"),
      );
    }

    next();
  };
}

/**
 * Express middleware allowing access if the user has the elevated permission
 * OR is the owner of the target resource.
 *
 * Usage:
 *   router.delete("/sessions/:id", requireAuth, requirePermissionOrOwner("sessions:revoke:any", req => session.userId), handler);
 */
export function requirePermissionOrOwner(
  permission: Permission,
  getOwnerId: (req: Request) => string | undefined,
) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized("Authentication required"));
    }

    if (!req.user.isActive) {
      return next(
        ApiError.forbidden(
          "Your account has been deactivated. Please contact support.",
        ),
      );
    }

    const ownerId = getOwnerId(req);
    const isOwner = ownerId && req.user.id === ownerId;

    if (isOwner) {
      return next();
    }

    const role = (req.role || req.user.role) as Role;
    if (hasPermission(role, permission)) {
      return next();
    }

    logger.warn(
      {
        userId: req.user.id,
        role,
        requiredPermission: permission,
        targetOwnerId: ownerId,
        path: req.originalUrl,
        method: req.method,
      },
      "Ownership authorization failed: User is neither owner nor has elevated permission",
    );

    return next(
      ApiError.forbidden("You do not have permission to access this resource"),
    );
  };
}
