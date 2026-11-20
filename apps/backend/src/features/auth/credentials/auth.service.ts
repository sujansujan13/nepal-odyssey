import bcrypt from "bcrypt";
import { ROLES } from "@starter/types";
import { User } from "../models/user.model.js";
import {
  sendVerificationEmail,
  verifyEmailToken,
} from "../verification/email-verification.service.js";
import { logger } from "../../../config/logger.js";
import { ApiError } from "../../../errors/api-error.js";
import crypto from "crypto";
import {
  clearResetPasswordToken,
  consumeResetTokenandSetPassword,
  savePasswordResetToken,
} from "../password-reset/password-reset.repository.js";
import { env } from "../../../config/env.js";
import { passwordResetEmailTemplate } from "../password-reset/password-reset.template.js";
import { accountExistsEmailTemplate } from "./account-exists.template.js";
import { emailProvider } from "../email/email.service.js";
import { Session } from "../models/session.model.js";
import { generateTokens } from "../../../utils/token.utils.js";

export interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
}

export async function registerUser({
  name,
  email,
  password,
}: RegisterUserInput): Promise<void> {
  const normalizedEmail = email.toLowerCase();

  try {
    const passwordHash = await bcrypt.hash(password, 12);

    const isInitialAdmin =
      Boolean(env.INITIAL_ADMIN_EMAIL) &&
      normalizedEmail === env.INITIAL_ADMIN_EMAIL?.toLowerCase();

    const user = await User.create({
      name,
      email: normalizedEmail,
      passwordHash,
      role: isInitialAdmin ? ROLES.ADMIN : ROLES.MEMBER,
      isActive: true,
      isEmailVerified: false,
    });

    try {
      await sendVerificationEmail({
        id: user.id,
        name: user.name,
        email: user.email,
      });
    } catch (error) {
      // Do not log tokens, URLs, or provider credentials.
      // A resend endpoint lets the user retry delivery.
      logger.error({ userId: user.id }, "Verification email delivery failed");
    }
  } catch (error: any) {
    // Handle MongoDB Duplicate Email Error (E11000)
    if (error?.code === 11000) {
      const existingUser = await User.findOne({
        email: normalizedEmail,
      });

      if (existingUser) {
        if (!existingUser.isEmailVerified) {
          // If account exists but is unverified, re-send verification email
          try {
            await sendVerificationEmail({
              id: existingUser.id,
              name: existingUser.name,
              email: existingUser.email,
            });
          } catch (sendErr) {
            logger.error(
              { userId: existingUser.id, err: sendErr },
              "Re-verification email failed",
            );
          }
        } else {
          // If account exists and is already verified, send account exists / security notification email
          try {
            const loginUrl = new URL("/login", env.FRONTEND_URL).toString();
            const resetPasswordUrl = new URL(
              "/forgot-password",
              env.FRONTEND_URL,
            ).toString();

            const message = accountExistsEmailTemplate({
              name: existingUser.name,
              loginUrl,
              resetPasswordUrl,
            });

            await emailProvider.send({
              to: existingUser.email,
              subject: message.subject,
              text: message.text,
              html: message.html,
            });

            logger.info(
              { userId: existingUser.id },
              "Account already exists security notification email sent",
            );
          } catch (sendErr) {
            logger.error(
              { userId: existingUser.id, err: sendErr },
              "Account exists notification email delivery failed",
            );
          }
        }
      }

      // Return gracefully to preserve anti-enumeration response
      return;
    }

    throw error;
  }
}

export async function verifyUserEmail(token: string): Promise<void> {
  const verified = await verifyEmailToken(token);

  if (!verified) {
    throw ApiError.badRequest("Invalid or expired verification link");
  }
}

export async function resendVerificationEmail(email: string): Promise<void> {
  const normalizedEmail = email.toLowerCase();

  const user = await User.findOne({
    email: normalizedEmail,
    isEmailVerified: false,
  }).select("_id name email");

  if (user) {
    try {
      await sendVerificationEmail({
        id: user.id,
        name: user.name,
        email: user.email,
      });
    } catch (error) {
      // Record a safe operational event using your logger.
      logger.error({ userId: user.id }, "Verification email delivery failed");
    }
  }
}

export interface LoginParams {
  email: string;
  password: string;
  ip: string;
  userAgent: string;
}

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export async function loginUser({
  email,
  password,
  ip,
  userAgent,
}: LoginParams) {
  const user = await User.findOne({ email }).select("+passwordHash");

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  if (!user.isActive) {
    throw ApiError.forbidden(
      "Your account has been deactivated. Please contact support.",
    );
  }

  // Bootstrap promotion: Auto-promote designated email to admin if configured
  if (
    env.INITIAL_ADMIN_EMAIL &&
    user.email === env.INITIAL_ADMIN_EMAIL.toLowerCase() &&
    user.role !== ROLES.ADMIN
  ) {
    user.role = ROLES.ADMIN;
    await user.save();
    logger.info(
      { userId: user.id, email: user.email },
      "User promoted to admin via INITIAL_ADMIN_EMAIL bootstrap",
    );
  }

  if (!user.isEmailVerified) {
    throw ApiError.unauthorized("Please verify your email before logging in ");
  }

  // Create empty session first to get its _id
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

  // Save session and update user's lastLoginAt concurrently
  await Promise.all([
    session.save(),
    User.findByIdAndUpdate(user._id, { lastLoginAt: new Date() }),
  ]);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      avatarUrl: user.avatarUrl,
      isEmailVerified: user.isEmailVerified,
      createdAt: user.createdAt?.toISOString(),
    },
  };
}

// LOGOUT CURRENT: Deletes only the active device session
export async function logoutCurrentSession(sessionId: string) {
  await Session.findByIdAndUpdate(sessionId, {
    isRevoked: true,
    revokedAt: new Date(),
  });
}

// LOGOUT ALL: Deletes every session belonging to this user
export async function logoutAllSessions(userId: string) {
  await Session.updateMany(
    { userId, isRevoked: false },
    { isRevoked: true, revokedAt: new Date() },
  );
}

// view active sessions
export async function getUserSessions(
  userId: string,
  currentSessionId: string,
) {
  const sessions = await Session.find({
    userId,
    isRevoked: false,
    expiresAt: { $gt: new Date() },
  }).sort({ lastActiveAt: -1 });

  return sessions.map((s) => ({
    id: s.id,
    ip: s.ip,
    userAgent: s.userAgent,
    createdAt: s.createdAt,
    lastActiveAt: s.lastActiveAt, // Frontend can format with formatDistanceToNow()
    isCurrent: s.id === currentSessionId,
  }));
}

// REVOKE SPECIFIC DEVICE: Remotely terminate a session
export async function revokeSessionById(
  userId: string,
  targetSessionId: string,
) {
  const session = await Session.findOneAndUpdate(
    {
      _id: targetSessionId,
      userId,
      isRevoked: false,
    },
    {
      isRevoked: true,
      revokedAt: new Date(),
    },
  );

  if (!session) {
    throw ApiError.notFound("Session Not Found");
  }
}

// 6. REFRESH TOKEN: Rotates token within the same session
export async function refreshUserSession(incomingRefreshToken: string) {
  const tokenHash = hashToken(incomingRefreshToken);
  const session = await Session.findOne({
    refreshTokenHash: tokenHash,
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    throw ApiError.unauthorized("Session expired or invalid refresh token");
  }

  // REPLAY ATTACK DETECTION:
  if (session.isRevoked) {
    // Compromised token used! Kick user out of ALL devices for safety:
    await Session.updateMany({ userId: session.userId }, { isRevoked: true });
    throw ApiError.unauthorized(
      "Security alert: Attempted reuse of revoked session. All sessions terminated.",
    );
  }

  // Verify user still exists and is active
  const user = await User.findById(session.userId);
  if (!user || !user.isActive) {
    session.isRevoked = true;
    await session.save();
    throw ApiError.unauthorized(
      "Account has been deactivated or does not exist",
    );
  }

  // Issue new tokens & rotate refresh token in DB
  const { accessToken, refreshToken: newRefreshToken } = generateTokens(
    user.id,
    session.id,
    user.role,
  );

  session.refreshTokenHash = hashToken(newRefreshToken);
  session.expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await session.save();

  return { accessToken, newRefreshToken };
}

const TOKEN_TTL_MS = 1000 * 60 * 30;

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function requestPasswordReset(email: string): Promise<void> {
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({
    email: normalizedEmail,
    isEmailVerified: true,
  });

  if (!user || !user.isActive) {
    return;
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha-256").update(rawToken).digest("hex");
  const tokenExpiresAt = new Date(Date.now() + TOKEN_TTL_MS);

  await savePasswordResetToken(user._id, tokenHash, tokenExpiresAt);

  const resetUrl = new URL("/reset-password", env.FRONTEND_URL);
  resetUrl.searchParams.set("token", rawToken);

  const message = passwordResetEmailTemplate({
    name: user.name,
    resetUrl: resetUrl.toString(),
  });

  try {
    await emailProvider.send({
      to: user.email,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
  } catch (error) {
    await clearResetPasswordToken(user.id, tokenHash);
    logger.error({ userId: user.id }, "Password reset email delivery failed");
  }
}

export async function resetPassword(
  token: string,
  newPassword: string,
): Promise<boolean> {
  const tokenHash = hashToken(token);
  const newPasswordHash = await bcrypt.hash(newPassword, 12);
  const user = await consumeResetTokenandSetPassword(
    tokenHash,
    newPasswordHash,
  );
  if (!user) {
    return false;
  }

  // Security: Invalidate all existing sessions and refresh tokens across all devices
  await logoutAllSessions(user.id);

  return true;
}
