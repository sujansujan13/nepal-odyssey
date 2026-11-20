import { api } from "../client";
import type { ApiResponse, Session } from "@starter/types";

/**
 * Fetch all active device sessions for the authenticated user.
 * Endpoint: GET /api/auth/sessions
 */
export const getSessions = async () => {
  const res = await api.get<ApiResponse<{ sessions: Session[] }>>("/api/auth/sessions");
  return res.data;
};

/**
 * Remotely terminate a specific session by its ID.
 * Endpoint: DELETE /api/auth/sessions/:sessionId
 */
export const revokeSession = async (sessionId: string) => {
  const res = await api.delete<ApiResponse<null>>(`/api/auth/sessions/${sessionId}`);
  return res.data;
};

