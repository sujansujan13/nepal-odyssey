/**
 * Authentication & Authorization Routes
 *
 * Request Validation (`validate` middleware):
 * - Body:   `validate(schema)` or `validate(schema, "body")` -> Validates & sanitizes `req.body` (default).
 * - Query:  `validate(schema, "query")`                      -> Validates URL query parameters (`req.query`).
 * - Params: `validate(schema, "params")`                     -> Validates URL route parameters (`req.params`).
 */

import { Router } from "express";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { validate } from "../../middleware/validation.middleware.js";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "@starter/validations";
import {
  forgotPassword,
  getMe,
  handleResetPassword,
  listSessions,
  login,
  logout,
  logoutAll,
  refreshToken,
  register,
  resendVerification,
  revokeSession,
  verifyEmail,
} from "./credentials/auth.controller.js";
import { requireAuth } from "../../middleware/auth.middleware.js";
import {
  redirectToOAuthProvider,
  handleOAuthCallback,
  getConnectedAccounts,
  unlinkAccount,
} from "./oauth/oauth.controller.js";

const router = Router();

const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

const verificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

const resendLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const ip = ipKeyGenerator(req.ip ?? "");
    return `${ip}_${email}`;
  },
});

const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 3, // max 3 requests per hour
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    return `${ipKeyGenerator(req.ip ?? "")}_${email}`;
  },
});

const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5, // max 5 attempts per IP
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

const loginLimiter = rateLimit({
  windowMs: 1000 * 15 * 60,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts, Please try again after 15 minutes",
  },
  keyGenerator: (req) => {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    return `${ipKeyGenerator(req.ip ?? "")}_${email}`;
  },
});

// 2. Refresh Token Limiter (Tracked by IP)
const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30, // max 30 refreshes per 15 mins per IP
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many token refresh requests. Please try again later.",
  },
});

router.post(
  "/register",
  registrationLimiter,
  validate(registerSchema),
  register,
);

router.post(
  "/verify-email",
  verificationLimiter,
  validate(verifyEmailSchema),
  verifyEmail,
);

router.post(
  "/resend-verification",
  resendLimiter,
  validate(resendVerificationSchema),
  resendVerification,
);

router.post("/login", loginLimiter, validate(loginSchema), login);
router.post("/refresh-token", refreshLimiter, refreshToken);

router.post("/logout", requireAuth, logout);
router.post("/logout-all", requireAuth, logoutAll);
router.get("/sessions", requireAuth, listSessions);
router.delete("/sessions/:sessionId", requireAuth, revokeSession);

router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  validate(forgotPasswordSchema),
  forgotPassword,
);

router.post(
  "/reset-password",
  resetPasswordLimiter,
  validate(resetPasswordSchema),
  handleResetPassword,
);

router.get("/me", requireAuth, getMe);

// ==============================================================================
// OAuth 2.0 / OIDC Routes (Google & GitHub)
// ==============================================================================
router.get("/oauth/google", redirectToOAuthProvider("google"));
router.get("/oauth/google/callback", handleOAuthCallback("google"));

router.get("/oauth/github", redirectToOAuthProvider("github"));
router.get("/oauth/github/callback", handleOAuthCallback("github"));

// Connected Accounts Management (Protected)
router.get("/oauth/accounts", requireAuth, getConnectedAccounts);
router.delete("/oauth/accounts/:provider", requireAuth, unlinkAccount);

export default router;
