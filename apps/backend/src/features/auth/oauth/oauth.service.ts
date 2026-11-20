import { env } from "../../../config/env.js";
import { ApiError } from "../../../errors/api-error.js";
import { ROLES } from "@starter/types";
import { OAuthAccount } from "./oauth-account.model.js";
import { User, type UserDocument } from "../models/user.model.js";
import { logger } from "../../../config/logger.js";

export type OAuthProvider = "google" | "github";

export interface NormalizedOAuthProfile {
  provider: OAuthProvider;
  providerId: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

// ==============================================================================
// 1. AUTHORIZATION URL BUILDERS
// ==============================================================================

export function getOAuthAuthorizationUrl(
  provider: OAuthProvider,
  state: string,
): string {
  if (provider === "google") {
    if (
      !env.GOOGLE_CLIENT_ID ||
      !env.GOOGLE_CLIENT_SECRET ||
      !env.GOOGLE_CALLBACK_URL
    ) {
      throw ApiError.internal("Google OAuth is not configured on the server");
    }

    const params = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: env.GOOGLE_CALLBACK_URL,
      response_type: "code",
      scope: "openid email profile",
      state,
      access_type: "offline",
      prompt: "select_account",
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  if (provider === "github") {
    if (
      !env.GITHUB_CLIENT_ID ||
      !env.GITHUB_CLIENT_SECRET ||
      !env.GITHUB_CALLBACK_URL
    ) {
      throw ApiError.internal("GitHub OAuth is not configured on the server");
    }

    const params = new URLSearchParams({
      client_id: env.GITHUB_CLIENT_ID,
      redirect_uri: env.GITHUB_CALLBACK_URL,
      scope: "read:user user:email", // user:email is needed to retrieve private emails
      state,
    });

    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  throw ApiError.badRequest(`Unsupported OAuth provider: ${provider}`);
}

// ==============================================================================
// 2. TOKEN EXCHANGE & PROFILE NORMALIZATION
// ==============================================================================

async function exchangeGoogleCode(code: string): Promise<NormalizedOAuthProfile> {
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID!,
      client_secret: env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: env.GOOGLE_CALLBACK_URL!,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    const errorBody = await tokenRes.text();
    logger.error({ errorBody }, "Google token exchange failed");
    throw ApiError.badRequest(`Failed to exchange code with Google: ${errorBody}`);
  }

  const { id_token } = (await tokenRes.json()) as { id_token?: string };
  if (!id_token) {
    throw ApiError.unauthorized("No ID token returned by Google");
  }

  // Verify the ID token via Google's tokeninfo endpoint
  const infoRes = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${id_token}`,
  );

  if (!infoRes.ok) {
    throw ApiError.unauthorized("Google ID token validation failed");
  }

  const data = (await infoRes.json()) as {
    sub: string;
    email: string;
    name: string;
    picture?: string;
  };

  return {
    provider: "google",
    providerId: data.sub,
    email: data.email,
    name: data.name || data.email.split("@")[0] || "Google User",
    avatarUrl: data.picture,
  };
}

async function exchangeGithubCode(code: string): Promise<NormalizedOAuthProfile> {
  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: env.GITHUB_CALLBACK_URL,
    }),
  });

  if (!tokenRes.ok) {
    const errorBody = await tokenRes.text();
    logger.error({ errorBody }, "GitHub token exchange failed");
    throw ApiError.badRequest(`Failed to exchange code with GitHub: ${errorBody}`);
  }

  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    throw ApiError.unauthorized("No access token returned by GitHub");
  }

  const headers = {
    Authorization: `Bearer ${tokenData.access_token}`,
    "User-Agent": "MERN-Auth-App", // GitHub strictly requires a User-Agent header
  };

  // 1. Fetch user public profile
  const userRes = await fetch("https://api.github.com/user", { headers });
  if (!userRes.ok) {
    throw ApiError.unauthorized("Failed to fetch GitHub user profile");
  }

  const userData = (await userRes.json()) as {
    id: number;
    login: string;
    name?: string;
    avatar_url?: string;
    email?: string;
  };

  // 2. Fetch verified email (handles cases where email is set to private)
  let email = userData.email;
  if (!email) {
    const emailsRes = await fetch("https://api.github.com/user/emails", {
      headers,
    });
    if (emailsRes.ok) {
      const emails = (await emailsRes.json()) as Array<{
        email: string;
        primary: boolean;
        verified: boolean;
      }>;
      const primaryVerified = emails.find((e) => e.primary && e.verified);
      email = primaryVerified?.email;
    }
  }

  if (!email) {
    throw ApiError.badRequest(
      "No verified email associated with this GitHub account",
    );
  }

  return {
    provider: "github",
    providerId: String(userData.id),
    email,
    name: userData.name || userData.login,
    avatarUrl: userData.avatar_url,
  };
}

export async function exchangeOAuthCodeForProfile(
  provider: OAuthProvider,
  code: string,
): Promise<NormalizedOAuthProfile> {
  return provider === "google"
    ? exchangeGoogleCode(code)
    : exchangeGithubCode(code);
}

// ==============================================================================
// 3. UNIFIED USER PROVISIONING & ACCOUNT LINKING
// ==============================================================================

export async function findOrCreateOAuthUser(
  profile: NormalizedOAuthProfile,
): Promise<UserDocument> {
  const normalizedEmail = profile.email.toLowerCase().trim();

  // 1. Check if this exact third-party identity is already connected
  const existingAccount = await OAuthAccount.findOne({
    provider: profile.provider,
    providerUserId: profile.providerId,
  });

  if (existingAccount) {
    const user = await User.findById(existingAccount.userId);
    if (user) {
      return user;
    }
  }

  // 2. Check if a User already exists with the same email
  let user = await User.findOne({ email: normalizedEmail });

  const isInitialAdmin =
    Boolean(env.INITIAL_ADMIN_EMAIL) &&
    normalizedEmail === env.INITIAL_ADMIN_EMAIL?.toLowerCase();

  if (!user) {
    // Brand new user -> Create core User document
    user = await User.create({
      name: profile.name,
      email: normalizedEmail,
      avatarUrl: profile.avatarUrl,
      role: isInitialAdmin ? ROLES.ADMIN : ROLES.MEMBER,
      isActive: true,
      isEmailVerified: true, // OAuth providers verify emails
    });
  } else {
    let shouldSave = false;

    // Bootstrap promotion: Auto-promote designated email to admin if configured
    if (isInitialAdmin && user.role !== ROLES.ADMIN) {
      user.role = ROLES.ADMIN;
      shouldSave = true;
      logger.info(
        { userId: user.id, email: user.email },
        "OAuth user promoted to admin via INITIAL_ADMIN_EMAIL bootstrap",
      );
    }

    if (!user.isEmailVerified) {
      // If account was unverified, authenticating with OAuth verifies it
      user.isEmailVerified = true;
      shouldSave = true;
    }

    if (profile.avatarUrl && !user.avatarUrl) {
      user.avatarUrl = profile.avatarUrl;
      shouldSave = true;
    }

    if (shouldSave) {
      await user.save();
    }
  }

  // 3. Link this OAuthAccount to the User
  await OAuthAccount.create({
    userId: user._id,
    provider: profile.provider,
    providerUserId: profile.providerId,
    email: normalizedEmail,
  });

  return user;
}

// ==============================================================================
// 4. ACCOUNT MANAGEMENT HELPERS
// ==============================================================================

export async function listUserConnectedAccounts(userId: string) {
  const accounts = await OAuthAccount.find({ userId })
    .select("provider email createdAt")
    .sort({ createdAt: 1 });

  return accounts.map((acc) => ({
    provider: acc.provider,
    email: acc.email,
    connectedAt: acc.createdAt,
  }));
}

export async function disconnectOAuthAccount(
  userId: string,
  provider: string,
): Promise<void> {
  const user = await User.findById(userId).select("+passwordHash");
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const linkedAccounts = await OAuthAccount.find({ userId });
  const hasPassword = Boolean(user.passwordHash);

  // Safety Guard: Don't let users lock themselves out
  if (!hasPassword && linkedAccounts.length <= 1) {
    throw ApiError.badRequest(
      "Cannot disconnect your only login method. Please set a password first.",
    );
  }

  const deleted = await OAuthAccount.findOneAndDelete({
    userId,
    provider: provider.toLowerCase(),
  });

  if (!deleted) {
    throw ApiError.notFound(`No connected ${provider} account found to remove.`);
  }
}

