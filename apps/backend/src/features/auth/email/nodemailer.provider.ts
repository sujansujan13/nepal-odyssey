import nodemailer from "nodemailer";
import { env } from "../../../config/env.js";
import type { EmailProvider, SendEmailInput } from "./email.types.js";

type Transporter = ReturnType<typeof nodemailer.createTransport>;

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (transporter) {
    return transporter;
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = env;

  if (!SMTP_HOST?.trim() || !SMTP_USER?.trim() || !SMTP_PASS?.trim()) {
    throw new Error("SMTP configuration is incomplete");
  }

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    // Only require TLS for standard STARTTLS port 587 or in production
    requireTLS: SMTP_PORT === 587 || env.NODE_ENV === "production",

    // Enable connection pooling for production performance
    pool: true,
    maxConnections: 5,
    maxMessages: 100,

    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },

    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,

    tls: {
      minVersion: "TLSv1.2",
    },

    disableFileAccess: true,
    disableUrlAccess: true,
  });

  return transporter;
}

export const nodemailerProvider: EmailProvider = {
  async send(input: SendEmailInput): Promise<void> {
    await getTransporter().sendMail({
      from: env.EMAIL_FROM,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
    });
  },
};
