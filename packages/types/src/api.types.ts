/**
 * Unified API Response structure returned by backend endpoints.
 */
export interface ApiResponse<T = unknown> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
}

/**
 * Detail for field-level validation errors.
 */
export interface ApiErrorDetail {
  field?: string;
  message: string;
}

/**
 * Structured Error Payload returned by error middleware.
 */
export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: ApiErrorDetail[] | string[];
}

/**
 * System Health status returned by GET /health.
 */
export interface SystemHealth {
  status: "ok" | "degraded";
  database: "connected" | "disconnected";
  uptimeSeconds: number;
  timestamp: string;
}
