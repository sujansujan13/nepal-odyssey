import { api } from "../client";
import type { ApiResponse, OAuthAccount } from "@starter/types";

/**
 * Retrieve all OAuth accounts connected to the authenticated user.
 * Endpoint: GET /api/auth/oauth/accounts
 */
export const getConnectedAccounts = async () => {
  const res = await api.get<ApiResponse<{ accounts: OAuthAccount[] }>>("/api/auth/oauth/accounts");
  return res.data;
};

/**
 * Disconnect a third-party OAuth account (Google or GitHub).
 * Endpoint: DELETE /api/auth/oauth/accounts/:provider
 */
export const unlinkOAuthAccount = async (provider: "google" | "github") => {
  const res = await api.delete<ApiResponse<null>>(`/api/auth/oauth/accounts/${provider}`);
  return res.data;
};

/**
 * Helper to get the direct backend OAuth initiation URL.
 * Redirects the user directly to the provider consent screen.
 */
export const getOAuthUrl = (provider: "google" | "github"): string => {
  const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  return `${baseURL}/api/auth/oauth/${provider}`;
};

