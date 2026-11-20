import { env } from "../../../config/env.js";
import type { EmailProvider } from "./email.types.js";
import { nodemailerProvider } from "./nodemailer.provider.js";
import { resendProvider } from "./resend.provider.js";

export const emailProvider: EmailProvider =
  env.EMAIL_PROVIDER === "nodemailer" ? nodemailerProvider : resendProvider;
