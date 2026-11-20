import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { Role } from "@starter/types";
import { ApiError } from "../errors/api-error.js";
import { env } from "../config/env.js";
import { Session } from "../features/auth/models/session.model.js";
import { User, type UserDocument } from "../features/auth/models/user.model.js";
import { logger } from "../config/logger.js";
import type { AccessTokenPayload } from "../utils/token.utils.js";

declare global {
  namespace Express {
    interface Request {
      user?: UserDocument;
      sessionId?: string;
      role?: Role;
    }
  }
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      throw ApiError.unauthorized("Authentication required");
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(
      token,
      env.ACCESS_TOKEN_SECRET,
    ) as AccessTokenPayload;

    // Check if session is still alive in MongoDB
    const session = await Session.findById(decoded.sessionId);
    if (!session || session.isRevoked) {
      throw ApiError.unauthorized(
        "Session has been revoked. Please log in again.",
      );
    }

    // PRODUCTION PATTERN: Throttle updates to once every 5 minutes
    const FIVE_MINUTES_MS = 5 * 60 * 1000;
    const now = Date.now();
    if (
      !session.lastActiveAt ||
      now - session.lastActiveAt.getTime() > FIVE_MINUTES_MS
    ) {
      // Fire-and-forget: do NOT await so the user request is not delayed
      Session.findByIdAndUpdate(session._id, {
        lastActiveAt: new Date(now),
      }).catch((err: unknown) => {
        logger.warn(
          { sessionId: session._id, err },
          "Failed to update session lastActiveAt",
        );
      });
    }

    const user = await User.findById(decoded.sub).select("-passwordHash");
    if (!user) {
      throw ApiError.unauthorized("User no longer exists");
    }

    if (!user.isActive) {
      throw ApiError.forbidden(
        "Your account has been deactivated. Please contact support.",
      );
    }

    req.user = user;
    req.sessionId = session.id;
    req.role = decoded.role || user.role;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return next(ApiError.unauthorized("Invalid or expired access token"));
    }
    next(error);
  }
}

/**
 * Optional authentication middleware.
 * If a valid Bearer token is provided, attaches `req.user`, `req.sessionId`, `req.role`.
 * If no token is provided or token is invalid, continues without throwing 401.
 */
export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return next();
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(
      token,
      env.ACCESS_TOKEN_SECRET,
    ) as AccessTokenPayload;

    const session = await Session.findById(decoded.sessionId);
    if (!session || session.isRevoked) {
      return next();
    }

    const user = await User.findById(decoded.sub).select("-passwordHash");
    if (user && user.isActive) {
      req.user = user;
      req.sessionId = session.id;
      req.role = decoded.role || user.role;
    }

    next();
  } catch {
    // If token validation fails, proceed as guest
    next();
  }
}
