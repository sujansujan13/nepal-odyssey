/**
 * Centralized Operational API Error
 *
 * Usage in Services & Controllers:
 * Throw directly in business logic; Express 5 forwards thrown errors to error.middleware.ts automatically.
 *
 * Examples:
 * - 400: `throw ApiError.badRequest("Invalid email format");`
 * - 401: `throw ApiError.unauthorized("Invalid credentials or session expired");`
 * - 403: `throw ApiError.forbidden("You do not have permission to perform this action");`
 * - 404: `throw ApiError.notFound("User account not found");`
 * - 409: `throw ApiError.conflict("Email address already registered");`
 * - Custom: `throw new ApiError(422, "Unprocessable Entity", errorsArray);`
 */

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly success: boolean;
  public readonly errors: unknown[];
  public readonly isOperational: boolean;

  constructor(
    statusCode: number,
    message = "Something went wrong",
    errors: unknown[] = [],
    stack = "",
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.success = false;
    this.errors = errors;
    this.isOperational = true;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  // Convenience static factories
  static badRequest(message = "Bad request", errors: unknown[] = []): ApiError {
    return new ApiError(400, message, errors);
  }

  static unauthorized(message = "Unauthorized", errors: unknown[] = []): ApiError {
    return new ApiError(401, message, errors);
  }

  static forbidden(message = "Forbidden", errors: unknown[] = []): ApiError {
    return new ApiError(403, message, errors);
  }

  static notFound(message = "Resource not found", errors: unknown[] = []): ApiError {
    return new ApiError(404, message, errors);
  }

  static conflict(message = "Resource conflict", errors: unknown[] = []): ApiError {
    return new ApiError(409, message, errors);
  }

  static internal(message = "Internal server error", errors: unknown[] = []): ApiError {
    const error = new ApiError(500, message, errors);
    // Mark system/unhandled errors as non-operational
    Object.assign(error, { isOperational: false });
    return error;
  }
}

// Backwards compatibility alias
export const AppError = ApiError;

export class ForbiddenError extends ApiError {
  constructor(message = "Forbidden: Access denied", errors: unknown[] = []) {
    super(403, message, errors);
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message = "Unauthorized: Authentication required", errors: unknown[] = []) {
    super(401, message, errors);
  }
}

