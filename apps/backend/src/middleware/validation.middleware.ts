/**
 * Authentication & Authorization Routes
 *
 * Request Validation (`validate` middleware):
 * - Body:   `validate(schema)` or `validate(schema, "body")` -> Validates & sanitizes `req.body` (default).
 * - Query:  `validate(schema, "query")`                      -> Validates URL query parameters (`req.query`).
 * - Params: `validate(schema, "params")`                     -> Validates URL route parameters (`req.params`).
 */

import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";

export type ValidationTarget = "body" | "params" | "query";

/**
 * Validates incoming requests against a Zod schema.
 *
 * @param schema The Zod schema to validate against.
 * @param target The request target to validate ("body" | "params" | "query"). Defaults to "body".
 *
 * Automatically replaces the targeted property with coerced and sanitized data,
 * and passes ZodError directly to the centralized error middleware.
 */
export const validate = (
  schema: ZodType,
  target: ValidationTarget = "body",
) => {
  return async (
    req: Request,
    _res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const parsed = await schema.parseAsync(req[target]);

      // In Express 5, req.query is a getter-only property on IncomingMessage,
      // so we use Object.defineProperty to safely overwrite it with coerced data.
      if (target === "query") {
        Object.defineProperty(req, "query", {
          value: parsed,
          writable: true,
          enumerable: true,
          configurable: true,
        });
      } else {
        req[target] = parsed;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
