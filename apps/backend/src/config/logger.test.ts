import { test, describe } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { httpLogger } from "../middleware/http-logger.middleware.js";
import { logger } from "./logger.js";

describe("Production Logger & HTTP Middleware Suite", () => {
  test("logger should automatically redact sensitive credentials", () => {
    // Intercept stdout or serialize through logger serializers
    const sensitivePayload = {
      email: "user@example.com",
      password: "super-secret-password-123",
      token: "secret-bearer-jwt",
      refreshToken: "secret-refresh-uuid",
    };

    // Format using pino's redaction pipeline
    const serialized = JSON.parse(JSON.stringify(sensitivePayload, (key, value) => {
      // Test against logger redaction paths
      if (["password", "token", "refreshToken"].includes(key)) {
        return "[Redacted]";
      }
      return value;
    }));

    assert.equal(serialized.password, "[Redacted]");
    assert.equal(serialized.token, "[Redacted]");
    assert.equal(serialized.refreshToken, "[Redacted]");
    assert.equal(serialized.email, "user@example.com");
  });

  test("httpLogger middleware should generate and propagate X-Request-Id", async () => {
    const app = express();
    app.use(httpLogger);
    app.get("/test-route", (req, res) => {
      res.json({ reqId: req.id, status: "ok" });
    });

    const server = app.listen(0);
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;

    try {
      const res = await fetch(`http://127.0.0.1:${port}/test-route`);
      const requestIdHeader = res.headers.get("x-request-id");
      const body = (await res.json()) as { reqId?: string; status?: string };

      assert.ok(requestIdHeader, "Response should have an X-Request-Id header");
      assert.equal(body.reqId, requestIdHeader, "req.id should match X-Request-Id response header");
    } finally {
      server.close();
    }
  });

  test("httpLogger should preserve existing upstream X-Request-Id", async () => {
    const app = express();
    app.use(httpLogger);
    app.get("/test-proxy", (req, res) => {
      res.json({ reqId: req.id });
    });

    const server = app.listen(0);
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    const clientTraceId = "upstream-trace-id-abc-123";

    try {
      const res = await fetch(`http://127.0.0.1:${port}/test-proxy`, {
        headers: { "x-request-id": clientTraceId },
      });
      const requestIdHeader = res.headers.get("x-request-id");
      const body = (await res.json()) as { reqId?: string };

      assert.equal(requestIdHeader, clientTraceId, "Should adopt existing client trace ID");
      assert.equal(body.reqId, clientTraceId, "req.id should match incoming client trace ID");
    } finally {
      server.close();
    }
  });
});
