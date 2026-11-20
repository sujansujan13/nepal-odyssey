import { Router } from "express";
import { PERMISSIONS, ROLES } from "@starter/types";
import {
  changeRoleSchema,
  listUsersQuerySchema,
  purgeUserSchema,
  updateUserStatusSchema,
} from "@starter/validations";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { requirePermission, requireRole } from "../../middleware/permission.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import {
  getTelemetry,
  listUsers,
  purgeUser,
  updateUserRole,
  updateUserStatus,
} from "./superadmin.controller.js";

const superadminRouter = Router();

// Apply requireAuth and requireRole(ROLES.SUPERADMIN) globally to all superadmin routes
superadminRouter.use(requireAuth);
superadminRouter.use(requireRole(ROLES.SUPERADMIN));

/**
 * GET /api/superadmin/users
 * Query: page, limit, search, role, status
 */
superadminRouter.get(
  "/users",
  validate(listUsersQuerySchema, "query"),
  listUsers,
);

/**
 * PATCH /api/superadmin/users/:id/role
 * Body: { role: "superadmin" | "admin" | "member" }
 */
superadminRouter.patch(
  "/users/:id/role",
  requirePermission(PERMISSIONS.ROLES_MANAGE),
  validate(changeRoleSchema, "body"),
  updateUserRole,
);

/**
 * PATCH /api/superadmin/users/:id/status
 * Body: { isActive: boolean }
 */
superadminRouter.patch(
  "/users/:id/status",
  validate(updateUserStatusSchema, "body"),
  updateUserStatus,
);

/**
 * DELETE /api/superadmin/users/:id
 * Body: { confirmEmail: string }
 */
superadminRouter.delete(
  "/users/:id",
  requirePermission(PERMISSIONS.USERS_PURGE),
  validate(purgeUserSchema, "body"),
  purgeUser,
);

/**
 * GET /api/superadmin/telemetry
 * Real-time system health and aggregate counters
 */
superadminRouter.get(
  "/telemetry",
  requirePermission(PERMISSIONS.SYSTEM_TELEMETRY),
  getTelemetry,
);

export default superadminRouter;
