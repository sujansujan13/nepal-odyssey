import express from "express";
import helmet from "helmet";
import cors from "cors";
import path from "node:path";

import authRoutes from "./features/auth/auth.route.js";
import adminRoutes from "./features/admin/admin.route.js";
import superadminRoutes from "./features/superadmin/superadmin.route.js";
import uploadRoutes from "./features/storage/upload.route.js";
import countryRoutes from "./features/travel/routes/country.route.js";
import destinationRoutes from "./features/travel/routes/destination.route.js";
import tourRoutes from "./features/travel/routes/tour.route.js";
import blogRoutes from "./features/travel/routes/blog.route.js";
import bookingRoutes from "./features/travel/routes/booking.route.js";
import inquiryRoutes from "./features/travel/routes/inquiry.route.js";
import { env } from "./config/env.js";
import { httpLogger } from "./middleware/http-logger.middleware.js";
import {
  errorHandler,
  notFoundHandler,
} from "./middleware/error.middleware.js";
import cookieParser from "cookie-parser";
import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";

const app = express();

// HTTP Request logging & Correlation ID tracking
app.use(httpLogger);

app.use(cookieParser());

// In production behind a reverse proxy or load balancer (Nginx, AWS ALB, Cloudflare, Render, Fly.io), Express sees every incoming request as originating from the proxy's IP address (e.g. 127.0.0.1).
if (env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// Hide Express identification header.
app.disable("x-powered-by");

// Security headers.
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

// Statically serve locally uploaded files
app.use(
  "/uploads",
  express.static(path.resolve(process.cwd(), "uploads"), {
    // maxAge determines how long the browser can cache a file before it needs to revalidate it.
    maxAge: "1d",
  }),
);

// Cross-origin configuration.
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true, // MANDATORY for cookies to work with your frontend!
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
    exposedHeaders: ["X-Request-Id"],
  }),
);

// Parse JSON request bodies.
app.use(express.json({ limit: "10kb" }));

// HEALTH CHECK (Placed before API routes and before notFoundHandler)
app.get("/health", (_req: Request, res: Response) => {
  const isDbConnected = mongoose.connection.readyState === 1;

  const healthData = {
    status: isDbConnected ? "ok" : "degraded",
    database: isDbConnected ? "connected" : "disconnected",
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  };
  // Return 503 if DB is disconnected so orchestrators/load-balancers detect failures
  const statusCode = isDbConnected ? 200 : 503;

  res.status(statusCode).json(healthData);
});

// Authentication routes.
app.use("/api/auth", authRoutes);

// Administrative & Authorization-protected routes.
app.use("/api/admin", adminRoutes);

// Superadmin Platform Control Plane routes.
app.use("/api/superadmin", superadminRoutes);

// Storage & File Upload routes.
app.use("/api/uploads", uploadRoutes);

// Travel & Expedition Core Domain routes.
app.use("/api/countries", countryRoutes);
app.use("/api/destinations", destinationRoutes);
app.use("/api/tours", tourRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/inquiries", inquiryRoutes);

// Handle unknown routes.
app.use(notFoundHandler);

// Centralized error handler.
app.use(errorHandler);

export default app;
