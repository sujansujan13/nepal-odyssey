/**
 * Standardized API Response Wrapper
 *
 * Usage in Controllers:
 * Used exclusively in HTTP controllers to format consistent, type-safe JSON responses.
 * (Note: Services should return raw domain data or throw ApiError, not return ApiResponse).
 *
 * Examples:
 * - 200 OK:      `res.status(200).json(ApiResponse.success(user, "Profile fetched"));`
 * - 201 Created: `res.status(201).json(ApiResponse.created(newPost, "Post created"));`
 * - Custom Code: `res.status(202).json(new ApiResponse(202, jobData, "Processing started"));`
 */

export class ApiResponse<T = unknown> {
  public readonly success: boolean;
  public readonly statusCode: number;
  public readonly message: string;
  public readonly data?: T;

  constructor(statusCode: number, data?: T, message = "Success") {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.success = statusCode < 400;
  }

  // Convenient static shortcuts
  static success<T>(data?: T, message = "Success"): ApiResponse<T> {
    return new ApiResponse(200, data, message);
  }

  static created<T>(
    data?: T,
    message = "Resource created successfully",
  ): ApiResponse<T> {
    return new ApiResponse(201, data, message);
  }
}
