import { Router } from "express";
import { PERMISSIONS } from "@starter/types";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { requirePermission } from "../../middleware/permission.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import { updateUserStatusSchema, listUsersQuerySchema } from "@starter/validations";
import {
  listUsers,
  updateUserStatus,
  getSystemStats,
} from "./admin.controller.js";

const adminRouter = Router();

// Apply requireAuth globally to all admin routes
adminRouter.use(requireAuth);

/**
 * GET /api/admin/users
 * Requires permission: 'users:read'
 */
adminRouter.get(
  "/users",
  requirePermission(PERMISSIONS.USERS_READ),
  validate(listUsersQuerySchema, "query"),
  listUsers,
);

/**
 * PATCH /api/admin/users/:id/status
 * Requires permission: 'users:write'
 */
adminRouter.patch(
  "/users/:id/status",
  requirePermission(PERMISSIONS.USERS_WRITE),
  validate(updateUserStatusSchema),
  updateUserStatus,
);

/**
 * GET /api/admin/system-stats
 * Requires permission: 'system:metrics'
 */
adminRouter.get(
  "/system-stats",
  requirePermission(PERMISSIONS.SYSTEM_METRICS),
  getSystemStats,
);

export default adminRouter;
