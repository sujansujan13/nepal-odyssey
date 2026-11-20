import axios, { AxiosError } from "axios";

/**
 * 1. Base Axios Instance
 * Automatically attaches base URL and sends cookies (for refresh token).
 */
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000",
  withCredentials: true, // Required to send & receive HTTP-only cookies
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * 2. In-Memory Access Token
 * Storing the token in memory keeps it safe from XSS attacks.
 */
let accessToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  accessToken = token;
};

export const getAuthToken = () => accessToken;

/**
 * 3. Request Interceptor
 * Injects the Bearer token into headers if available.
 */
api.interceptors.request.use((config) => {
  if (accessToken && config.headers) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

/**
 * 4. Response Interceptor (Silent 401 Token Refresh)
 * When an access token expires (401), automatically calls /refresh-token
 * and retries the original request once.
 */
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as typeof error.config & { _retry?: boolean };

    // Don't loop on auth endpoints (login, refresh)
    const isAuthRoute =
      originalRequest?.url?.includes("/api/auth/login") ||
      originalRequest?.url?.includes("/api/auth/refresh-token");

    if (error.response?.status === 401 && !originalRequest?._retry && !isAuthRoute) {
      originalRequest._retry = true;

      try {
        // Request a fresh access token using the HTTP-only refresh cookie
        const res = await axios.post<{ data: { accessToken: string } }>(
          `${api.defaults.baseURL}/api/auth/refresh-token`,
          {},
          { withCredentials: true }
        );

        const newAccessToken = res.data.data.accessToken;
        setAuthToken(newAccessToken);

        // Update authorization header and replay original request
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }
        return api(originalRequest);
      } catch (refreshError) {
        setAuthToken(null);
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

/**
 * 5. Helper to easily extract user-friendly error messages from API responses
 */
export const getErrorMessage = (error: unknown, fallback = "Something went wrong"): string => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};
