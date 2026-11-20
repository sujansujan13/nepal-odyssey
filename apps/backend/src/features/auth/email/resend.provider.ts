import { Resend } from "resend";
import { env } from "../../../config/env.js";
import type { EmailProvider, SendEmailInput } from "./email.types.js";

let resend: Resend | null = null;

function getResendClient(): Resend {
  if (resend) {
    return resend;
  }

  const apiKey = env.RESEND_API_KEY;

  if (!apiKey?.trim()) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  resend = new Resend(apiKey);
  return resend;
}

export const resendProvider: EmailProvider = {
  async send(input: SendEmailInput): Promise<void> {
    const { error } = await getResendClient().emails.send({
      from: env.EMAIL_FROM,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
    });

    if (error) {
      throw new Error("Resend failed to send the email", {
        cause: error,
      });
    }
  },
};
