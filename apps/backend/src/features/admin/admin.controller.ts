import type { Request, Response, NextFunction } from "express";
import type { Role } from "@starter/types";
import { adminService } from "./admin.service.js";
import { ApiResponse } from "../../utils/api-response.utils.js";
import { ApiError } from "../../errors/api-error.js";

/**
 * List users for administrative auditing.
 * GET /api/admin/users
 */
export async function listUsers(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) throw ApiError.unauthorized("Authentication required");

    const result = await adminService.listUsers(req.query, {
      id: req.user.id,
      role: req.user.role as Role,
    });

    return res
      .status(200)
      .json(ApiResponse.success(result, "Users retrieved successfully"));
  } catch (error) {
    next(error);
  }
}

/**
 * Update user status (isActive, role).
 * PATCH /api/admin/users/:id/status
 */
export async function updateUserStatus(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) throw ApiError.unauthorized("Authentication required");

    const targetUserId = req.params.id as string;
    const updatedUser = await adminService.updateUserStatus(
      targetUserId,
      req.body,
      {
        id: req.user.id,
        role: req.user.role as Role,
      },
    );

    return res
      .status(200)
      .json(
        ApiResponse.success(
          { user: updatedUser },
          "User status updated successfully",
        ),
      );
  } catch (error) {
    next(error);
  }
}

/**
 * Retrieve system-level statistics.
 * GET /api/admin/system-stats
 */
export async function getSystemStats(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const stats = await adminService.getSystemStats();

    return res
      .status(200)
      .json(ApiResponse.success(stats, "System statistics retrieved successfully"));
  } catch (error) {
    next(error);
  }
}
