import { createHash, randomBytes } from "node:crypto";
import { env } from "../../../config/env.js";
import { ApiError } from "../../../errors/api-error.js";
import { emailProvider } from "../email/email.service.js";
import { verificationEmailTemplate } from "./email-verification.template.js";
import {
  clearVerificationToken,
  consumeVerificationToken,
  saveVerificationToken,
} from "./email-verification.repository.js";

const TOKEN_TTL_MS = 30 * 60 * 1000; // time to live in ms

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function sendVerificationEmail(user: {
  id: string;
  name: string;
  email: string;
}): Promise<void> {
  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);

  const updatedUser = await saveVerificationToken(
    user.id,
    tokenHash,
    expiresAt,
  );

  if (!updatedUser) {
    throw ApiError.internal("Unable to issue verification token");
  }

  const url = new URL("/verify-email", env.FRONTEND_URL);
  url.searchParams.set("token", rawToken); //https://example.com/verify-email?token=abc123...

  const message = verificationEmailTemplate({
    name: user.name,
    verificationUrl: url.toString(),
  });

  try {
    await emailProvider.send({
      to: user.email,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
  } catch {
    // Clear only our token; do not erase a newer resend token.
    await clearVerificationToken(user.id, tokenHash);
    throw ApiError.internal("Verification email could not be sent");
  }
}

export async function verifyEmailToken(token: string): Promise<boolean> {
  const tokenHash = hashToken(token);
  const user = await consumeVerificationToken(tokenHash);

  return Boolean(user);
}
