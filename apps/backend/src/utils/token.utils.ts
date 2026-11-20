import crypto from "crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import type { CookieOptions } from "express";
import type { Role } from "@starter/types";

export interface AccessTokenPayload {
  sub: string;
  sessionId: string;
  role: Role;
}

export function hashToken(token: string) {
  return crypto.createHash("sha-256").update(token).digest("hex");
}

export function generateTokens(userId: string, sessionId: string, role: Role) {
  const payload: AccessTokenPayload = { sub: userId, sessionId, role };

  const accessToken = jwt.sign(
    payload,
    env.ACCESS_TOKEN_SECRET,
    { expiresIn: "15m" },
  );

  const refreshToken = crypto.randomBytes(40).toString("hex");

  return { accessToken, refreshToken };
}

export const refreshCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 1000 * 60 * 60 * 24 * 7,
  path: "/",
};
