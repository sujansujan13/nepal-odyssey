import type { Request, Response, NextFunction } from "express";
import { ApiError } from "../../../errors/api-error.js";
import { ApiResponse } from "../../../utils/api-response.utils.js";
import {
  getUserSessions,
  loginUser,
  logoutAllSessions,
  logoutCurrentSession,
  refreshUserSession,
  registerUser,
  requestPasswordReset,
  resendVerificationEmail,
  resetPassword,
  revokeSessionById,
  verifyUserEmail,
} from "./auth.service.js";
import { refreshCookieOptions } from "../../../utils/token.utils.js";
import { logger } from "../../../config/logger.js";

export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    await registerUser(req.body);

    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          null,
          "If registration was successful, check your email for verification instructions.",
        ),
      );
  } catch (error) {
    next(error);
  }
}

export async function verifyEmail(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    await verifyUserEmail(req.body.token);

    return res
      .status(200)
      .json(new ApiResponse(200, null, "Email verified successfully"));
  } catch (error) {
    next(error);
  }
}

export async function resendVerification(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    await resendVerificationEmail(req.body.email);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          null,
          "If an eligible account exists, verification instructions will be sent.",
        ),
      );
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  const { email, password } = req.body;

  const ip = req.ip || req.socket.remoteAddress || "Unknown IP";
  const userAgent = req.headers["user-agent"] || "Unknown Device";
  try {
    const { accessToken, refreshToken, user } = await loginUser({
      email,
      password,
      ip,
      userAgent,
    });
    res.cookie("refreshToken", refreshToken, refreshCookieOptions);
    return res
      .status(200)
      .json(ApiResponse.success({ accessToken, user }, "Login Successfull"));
  } catch (error) {
    logger.warn({ email, ip, userAgent }, "Login Failed");
    next(error);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    if (req.sessionId) {
      await logoutCurrentSession(req.sessionId);
    }
    res.clearCookie("refreshToken", refreshCookieOptions);
    return res.status(200).json(ApiResponse.success(null, "Logout Successful"));
  } catch (error) {
    logger.warn({ sessionId: req.sessionId }, "logout failed");
    next(error);
  }
}

export async function logoutAll(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    await logoutAllSessions(req.user?.id as string);
    res.clearCookie("refreshToken", refreshCookieOptions);
    return res
      .status(200)
      .json(
        ApiResponse.success(null, "Logged out from all devices successfully"),
      );
  } catch (error) {
    logger.warn({ userId: req.user?.id }, "Logout from all devices failed");
    next(error);
  }
}

// GET /sessions (View logged in devices)
export async function listSessions(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    // Guard: Guarantees both exist at runtime
    if (!req.user || !req.sessionId) {
      throw ApiError.unauthorized("Authentication required");
    }

    const sessions = await getUserSessions(req.user.id, req.sessionId);
    return res
      .status(200)
      .json(
        ApiResponse.success({ sessions }, "User sessions fetched successfully"),
      );
  } catch (error) {
    logger.warn(
      { userId: req.user?.id, sessionId: req.sessionId },
      "User sessions fetch failed",
    );
    next(error);
  }
}

// DELETE /sessions/:sessionId (Kick off a specific device)
export async function revokeSession(
  req: Request<{ sessionId: string }>,
  res: Response,
  next: NextFunction,
) {
  try {
    await revokeSessionById(req.user?.id as string, req.params.sessionId);
    return res
      .status(200)
      .json(ApiResponse.success(null, "Revoked the targeted session"));
  } catch (error) {
    logger.warn(
      { userId: req.user?.id, sessionId: req.params.sessionId },
      "revoking the taregeted session failed",
    );
    next(error);
  }
}

// POST /refresh-token
export async function refreshToken(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) throw ApiError.unauthorized("No Refresh Token provided");

    const { accessToken, newRefreshToken } = await refreshUserSession(token);
    res.cookie("refreshToken", newRefreshToken, refreshCookieOptions);

    return res
      .status(200)
      .json(ApiResponse.success({ accessToken }, "Refresh Token Rotated"));
  } catch (error) {
    // Clear stale or invalid cookie to prevent repeated failed rotation attempts
    res.clearCookie("refreshToken", refreshCookieOptions);
    logger.warn({ ip: req.ip }, "Refresh token rotation failed");
    next(error);
  }
}

export async function forgotPassword(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    await requestPasswordReset(req.body.email);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          null,
          "If an account with that email exists, reset instructions will be sent.",
        ),
      );
  } catch (error) {
    next(error);
  }
}

export async function handleResetPassword(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const success = await resetPassword(req.body.token, req.body.password);

    if (!success) {
      throw ApiError.badRequest("Invalid or expired Password Reset Link");
    }

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          null,
          "Password reset successful. You may now log in with your new password.",
        ),
      );
  } catch (error) {
    next(error);
  }
}

export async function getMe(req: Request, res: Response, next: NextFunction) {
  return res
    .status(200)
    .json(ApiResponse.success(req.user, "User profile retrieved"));
}
