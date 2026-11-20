import axios from "axios";
import { api } from "./client";
import type { SystemHealth } from "@starter/types";

/**
 * Fetches the backend system health and database connection status.
 * Hits GET /health on the Express server.
 */
export async function getSystemHealth(): Promise<SystemHealth> {
  const baseURL = api.defaults.baseURL || "http://localhost:5000";
  const res = await axios.get<SystemHealth>(`${baseURL}/health`, {
    timeout: 4000,
  });
  return res.data;
}

