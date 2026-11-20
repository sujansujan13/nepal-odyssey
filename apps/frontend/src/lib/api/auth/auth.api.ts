import { api, setAuthToken } from "../client";
import type { ApiResponse, AuthResponseData, User } from "@starter/types";
import type { LoginInput, RegisterInput } from "@starter/validations";

/**
 * Register a new user account.
 * Endpoint: POST /api/auth/register
 */
export const registerUser = async (data: RegisterInput) => {
  const res = await api.post<ApiResponse<null>>("/api/auth/register", data);
  return res.data;
};

/**
 * Log in with email and password.
 * Saves the received access token in memory.
 * Endpoint: POST /api/auth/login
 */
export const loginUser = async (data: LoginInput) => {
  const res = await api.post<ApiResponse<AuthResponseData>>("/api/auth/login", data);
  if (res.data.data?.accessToken) {
    setAuthToken(res.data.data.accessToken);
  }
  return res.data;
};

/**
 * Log out from the current device session.
 * Endpoint: POST /api/auth/logout
 */
export const logoutUser = async () => {
  try {
    const res = await api.post<ApiResponse<null>>("/api/auth/logout");
    return res.data;
  } finally {
    setAuthToken(null);
  }
};

/**
 * Invalidate all sessions for this user across all devices.
 * Endpoint: POST /api/auth/logout-all
 */
export const logoutAllDevices = async () => {
  try {
    const res = await api.post<ApiResponse<null>>("/api/auth/logout-all");
    return res.data;
  } finally {
    setAuthToken(null);
  }
};

/**
 * Fetch authenticated user profile.
 * Endpoint: GET /api/auth/me
 */
export const getMe = async () => {
  const res = await api.get<ApiResponse<User>>("/api/auth/me");
  return res.data;
};

/**
 * Verify email address with 64-char token.
 * Endpoint: POST /api/auth/verify-email
 */
export const verifyEmail = async (token: string) => {
  const res = await api.post<ApiResponse<null>>("/api/auth/verify-email", { token });
  return res.data;
};

/**
 * Resend verification email to an unverified user.
 * Endpoint: POST /api/auth/resend-verification
 */
export const resendVerification = async (email: string) => {
  const res = await api.post<ApiResponse<null>>("/api/auth/resend-verification", { email });
  return res.data;
};

/**
 * Request password reset instructions email.
 * Endpoint: POST /api/auth/forgot-password
 */
export const forgotPassword = async (email: string) => {
  const res = await api.post<ApiResponse<null>>("/api/auth/forgot-password", { email });
  return res.data;
};

/**
 * Reset password using the token sent via email.
 * Endpoint: POST /api/auth/reset-password
 */
export const resetPassword = async (data: { token: string; password: string }) => {
  const res = await api.post<ApiResponse<null>>("/api/auth/reset-password", data);
  return res.data;
};

