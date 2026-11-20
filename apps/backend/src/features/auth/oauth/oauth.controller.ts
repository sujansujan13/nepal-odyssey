import type { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import {
  getOAuthAuthorizationUrl,
  exchangeOAuthCodeForProfile,
  findOrCreateOAuthUser,
  listUserConnectedAccounts,
  disconnectOAuthAccount,
  type OAuthProvider,
} from "./oauth.service.js";
import { Session } from "../models/session.model.js";
import { User } from "../models/user.model.js";
import {
  generateTokens,
  hashToken,
  refreshCookieOptions,
} from "../../../utils/token.utils.js";
import { ApiResponse } from "../../../utils/api-response.utils.js";
import { env } from "../../../config/env.js";
import { logger } from "../../../config/logger.js";
import { ApiError } from "../../../errors/api-error.js";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// ==============================================================================
// 1. REDIRECT HANDLER (Initiates OAuth Flow)
// ==============================================================================

export function redirectToOAuthProvider(provider: OAuthProvider) {
  return (_req: Request, res: Response, next: NextFunction) => {
    try {
      const state = crypto.randomBytes(32).toString("hex");

      // Save state token in a short-lived HTTP-only cookie to prevent CSRF
      res.cookie(`oauth_state_${provider}`, state, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 10 * 60 * 1000, // 10 minutes
      });

      const redirectUrl = getOAuthAuthorizationUrl(provider, state);
      return res.redirect(redirectUrl);
    } catch (error) {
      next(error);
    }
  };
}

// ==============================================================================
// 2. CALLBACK HANDLER (Completes OAuth Flow & Issues Session)
// ==============================================================================

export function handleOAuthCallback(provider: OAuthProvider) {
  return async (req: Request, res: Response, _next: NextFunction) => {
    const cookieKey = `oauth_state_${provider}`;
    const savedState = req.cookies?.[cookieKey];

    try {
      const { code, state, error: providerError } = req.query;

      if (providerError) {
        logger.warn({ provider, providerError }, "User cancelled or denied OAuth consent");
        return res.redirect(
          `${env.FRONTEND_URL}/login?error=oauth_denied`,
        );
      }

      // 🔒 Anti-CSRF Check
      if (!state || !savedState || state !== savedState) {
        throw ApiError.forbidden("Invalid OAuth state (potential CSRF attempt)");
      }

      res.clearCookie(cookieKey);

      if (typeof code !== "string" || !code) {
        throw ApiError.badRequest("Authorization code is missing");
      }

      // 1. Exchange authorization code with provider for normalized profile
      const profile = await exchangeOAuthCodeForProfile(provider, code);

      // 2. Provision or link user in database
      const user = await findOrCreateOAuthUser(profile);

      if (!user.isActive) {
        return res.redirect(
          `${env.FRONTEND_URL}/login?error=account_deactivated`,
        );
      }

      // 3. Issue Session and JWT Tokens (matching standard login)
      const ip = req.ip || req.socket.remoteAddress || "Unknown IP";
      const userAgent = req.headers["user-agent"] || "Unknown Device";

      const session = new Session({
        userId: user._id,
        refreshTokenHash: "placeholder",
        ip,
        userAgent,
        lastActiveAt: new Date(),
        expiresAt: new Date(Date.now() + SESSION_TTL_MS),
      });

      const { accessToken, refreshToken } = generateTokens(
        user.id,
        session.id,
        user.role,
      );
      session.refreshTokenHash = hashToken(refreshToken);

      await Promise.all([
        session.save(),
        User.findByIdAndUpdate(user._id, { lastLoginAt: new Date() }),
      ]);

      // 4. Set HTTP-only refresh token cookie
      res.cookie("refreshToken", refreshToken, refreshCookieOptions);

      // 5. Redirect user to frontend success destination with accessToken
      return res.redirect(
        `${env.FRONTEND_URL}/auth/oauth-success?token=${accessToken}`,
      );
    } catch (error) {
      res.clearCookie(cookieKey);
      logger.error({ provider, err: error }, "OAuth callback processing failed");
      return res.redirect(
        `${env.FRONTEND_URL}/login?error=oauth_failed`,
      );
    }
  };
}

// ==============================================================================
// 3. CONNECTED ACCOUNTS MANAGEMENT
// ==============================================================================

export async function getConnectedAccounts(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const accounts = await listUserConnectedAccounts(req.user!.id);
    return res
      .status(200)
      .json(
        ApiResponse.success(
          { accounts },
          "Connected accounts fetched successfully",
        ),
      );
  } catch (error) {
    next(error);
  }
}

export async function unlinkAccount(
  req: Request<{ provider: string }>,
  res: Response,
  next: NextFunction,
) {
  try {
    const { provider } = req.params;
    await disconnectOAuthAccount(req.user!.id, provider);

    return res
      .status(200)
      .json(
        ApiResponse.success(
          null,
          `${provider} account disconnected successfully`,
        ),
      );
  } catch (error) {
    next(error);
  }
}

