import type { Request, Response, NextFunction } from "express";
import { ApiResponse } from "../../utils/api-response.utils.js";
import { superadminService } from "./superadmin.service.js";
import { ApiError } from "../../errors/api-error.js";
import type { Role } from "@starter/types";

/**
 * GET /api/superadmin/users
 * High-density directory search with pagination & filters.
 */
export async function listUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await superadminService.listAllUsers(req.query as any);
    return res.status(200).json(ApiResponse.success(result, "Users retrieved successfully"));
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/superadmin/users/:id/role
 * Mutates user role (Member <-> Admin <-> Superadmin).
 */
export async function updateUserRole(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw ApiError.unauthorized("Authentication required");

    const targetUserId = req.params.id as string;
    const { role } = req.body as { role: Role };

    const updatedUser = await superadminService.changeUserRole(
      { id: req.user.id, role: req.user.role as Role },
      targetUserId,
      role,
    );

    return res.status(200).json(ApiResponse.success(updatedUser, "User role updated successfully"));
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/superadmin/users/:id/status
 * Activates or deactivates user accounts.
 */
export async function updateUserStatus(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw ApiError.unauthorized("Authentication required");

    const targetUserId = req.params.id as string;
    const { isActive } = req.body as { isActive: boolean };

    const updatedUser = await superadminService.toggleUserStatus(
      { id: req.user.id, role: req.user.role as Role },
      targetUserId,
      isActive,
    );

    return res
      .status(200)
      .json(ApiResponse.success(updatedUser, "User status updated successfully"));
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/superadmin/users/:id
 * Permanently purges a user account with double-confirmation email check.
 */
export async function purgeUser(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw ApiError.unauthorized("Authentication required");

    const targetUserId = req.params.id as string;
    const { confirmEmail } = req.body as { confirmEmail: string };

    const result = await superadminService.purgeUser(
      { id: req.user.id, role: req.user.role as Role },
      targetUserId,
      confirmEmail,
    );

    return res
      .status(200)
      .json(ApiResponse.success(result, "User account permanently purged from the system"));
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/superadmin/telemetry
 * Fetches real-time server health, memory metrics, and user/session aggregates.
 */
export async function getTelemetry(_req: Request, res: Response, next: NextFunction) {
  try {
    const telemetry = await superadminService.getPlatformTelemetry();
    return res
      .status(200)
      .json(ApiResponse.success(telemetry, "Platform telemetry retrieved successfully"));
  } catch (error) {
    next(error);
  }
}
