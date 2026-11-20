/**
 * Application Logger (Pino)
 *
 * Enterprise Production-Grade Configuration:
 * 1. Log Levels: 'info' in production, 'debug' in development.
 * 2. Sensitive Data Redaction: Automatically censors passwords, tokens, auth headers, and cookies.
 * 3. Environment-Adaptive Transport:
 *    - Development: Human-readable, colorized terminal output via `pino-pretty`.
 *    - Production: High-performance, unformatted, single-line JSON for log aggregators (Datadog, Loki, CloudWatch).
 *
 * Scenarios & Examples:
 * - info:  Milestones & audit events
 *          `logger.info({ userId: user.id }, "User registered successfully");`
 * - warn:  Degraded states, suspicious events, or recoverable issues
 *          `logger.warn({ ip: req.ip, email }, "Repeated failed login attempt");`
 * - error: Caught exceptions & background task failures
 *          `logger.error({ err, userId }, "Failed to deliver verification email");`
 * - debug: Development-only troubleshooting (automatically silenced in production)
 *          `logger.debug({ state, provider }, "OAuth handshake payload received");`
 */

import pino from "pino";
import { env } from "./env.js";

const isProduction = env.NODE_ENV === "production";

export const logger = pino({
  level: isProduction ? "info" : "debug",

  // [SECURITY]: Automatically mask sensitive fields anywhere in logged metadata objects
  redact: {
    paths: [
      "password",
      "confirmPassword",
      "currentPassword",
      "newPassword",
      "token",
      "refreshToken",
      "accessToken",
      "req.headers.authorization",
      "req.headers.cookie",
      "*.password",
      "*.refreshToken",
      "*.token",
    ],
    censor: "[Redacted]",
  },

  // Pretty formatting during local development; pure zero-overhead JSON in production
  transport: !isProduction
    ? {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:HH:MM:ss.l",
          ignore: "pid,hostname",
        },
      }
    : undefined,
});
