import { pinoHttp } from "pino-http";
import crypto from "node:crypto";
import { logger } from "../config/logger.js";
import type { IncomingMessage, ServerResponse } from "node:http";

/**
 * Enterprise HTTP Traffic & Access Logger (Pino-HTTP)
 *
 * Middleware capabilities:
 * 1. Correlation ID: Injects or propagates `X-Request-Id` across requests and response headers.
 * 2. Scoped Logging: Injects `req.log` containing `req.id` for distributed log tracing.
 * 3. Traffic Telemetry: Automatically records method, path, response status, and duration (ms).
 * 4. Noise Suppression: Suppresses spammy health check pings (/health) from container monitors.
 * 5. Automatic Severity: 2xx/3xx -> info, 4xx -> warn, 5xx -> error.
 */
export const httpLogger = pinoHttp({
  logger,

  // Generate a UUID for each request, or adopt the upstream proxy/gateway X-Request-Id
  genReqId: (req: IncomingMessage, res: ServerResponse) => {
    const existingId = req.headers["x-request-id"] as string | undefined;
    const reqId = existingId || crypto.randomUUID();
    res.setHeader("X-Request-Id", reqId);
    return reqId;
  },

  // Skip high-frequency health-check polling from Docker / K8s / Cloud orchestrators
  autoLogging: {
    ignore: (req: IncomingMessage) => req.url === "/health",
  },

  // Automatically classify log level by response status code
  customLogLevel: (_req: IncomingMessage, res: ServerResponse, err?: Error) => {
    if (res.statusCode >= 500 || err) return "error";
    if (res.statusCode >= 400) return "warn";
    return "info";
  },

  // Custom clean success message
  customSuccessMessage: (req: IncomingMessage, res: ServerResponse, responseTime: number) => {
    return `${req.method} ${req.url} ${res.statusCode} (${responseTime}ms)`;
  },

  // Custom error message for failed requests
  customErrorMessage: (req: IncomingMessage, res: ServerResponse, err: Error) => {
    return `${req.method} ${req.url} ${res.statusCode} - ${err.message}`;
  },

  // Ensure request headers do not leak auth tokens into access logs
  redact: {
    paths: ["req.headers.authorization", "req.headers.cookie"],
    censor: "[Redacted]",
  },
});
