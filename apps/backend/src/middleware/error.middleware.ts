import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import mongoose from "mongoose";
import { ApiError } from "../errors/api-error.js";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    return next(err);
  }

  // 1. Known Operational Errors (ApiError)
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors.length > 0 && { errors: err.errors }),
    });
    return;
  }

  // 2. Zod Validation Errors
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: err.issues.map((i) => ({
        field: i.path.join("."),
        message: i.message,
      })),
    });
    return;
  }

  // 3. Mongoose CastError (e.g., malformed ObjectId)
  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      success: false,
      message: `Invalid format for field: ${err.path}`,
    });
    return;
  }

  // 4. Mongoose Schema Validation Error
  if (err instanceof mongoose.Error.ValidationError) {
    const errorMessages = Object.values(err.errors).map((e) => e.message);
    res.status(400).json({
      success: false,
      message: "Database validation error",
      errors: errorMessages,
    });
    return;
  }

  // 5. MongoDB Duplicate Key Error (code 11000)
  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code: unknown }).code === 11000
  ) {
    res.status(409).json({
      success: false,
      message: "Duplicate resource conflict",
    });
    return;
  }

  // 6. Express / Body-Parser Errors
  if (typeof err === "object" && err !== null) {
    const errObj = err as { type?: string };

    if (errObj.type === "entity.parse.failed") {
      res.status(400).json({
        success: false,
        message: "Invalid JSON request body",
      });
      return;
    }

    if (errObj.type === "entity.too.large") {
      res.status(413).json({
        success: false,
        message: "Request body is too large",
      });
      return;
    }
  }

  // 7. Unknown / Unhandled Programmer Errors (Log & Return Generic 500)
  logger.error({ err }, "Unhandled server exception");

  res.status(500).json({
    success: false,
    message: "Internal server error",
    ...(env.NODE_ENV === "development" && {
      stack: err instanceof Error ? err.stack : undefined,
    }),
  });
}

