import { ApiError } from "../../../errors/api-error.js";

function escapeHtml(value: string): string {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  return value.replace(/[&<>"']/g, (char) => entities[char]!);
}

function validateVerificationUrl(value: string): string {
  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw ApiError.badRequest("Invalid verification URL");
  }

  if (
    (url.protocol !== "https:" && url.protocol !== "http:") ||
    url.username ||
    url.password
  ) {
    throw ApiError.badRequest("Verification URL must use HTTP or HTTPS");
  }

  return url.toString();
}

interface VerificationEmailInput {
  name: string;
  verificationUrl: string;
}

interface EmailTemplate {
  subject: string;
  text: string;
  html: string;
}

export function verificationEmailTemplate(
  input: VerificationEmailInput,
): EmailTemplate {
  const name = input.name.trim();
  const verificationUrl = validateVerificationUrl(input.verificationUrl);

  const subject = "Verify your email address";
  const expiryMessage = "This verification link expires in 30 minutes.";
  const ignoreMessage =
    "If you did not create this account, you can safely ignore this email.";

  const text = [
    `Hello ${name},`,
    "",
    "Please verify your email address using the link below:",
    verificationUrl,
    "",
    expiryMessage,
    ignoreMessage,
  ].join("\n");

  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(verificationUrl);

  const html = `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${subject}</title>
  </head>

  <body style="margin:0; padding:0; background-color:#f4f4f5; font-family:Arial,Helvetica,sans-serif; color:#27272a;">
    <table
      role="presentation"
      width="100%"
      cellspacing="0"
      cellpadding="0"
      border="0"
      style="background-color:#f4f4f5; padding:32px 12px;"
    >
      <tr>
        <td align="center">
          <table
            role="presentation"
            width="100%"
            cellspacing="0"
            cellpadding="0"
            border="0"
            style="max-width:560px; background-color:#ffffff; border-radius:12px;"
          >
            <tr>
              <td style="padding:32px 24px;">
                <h1 style="margin:0 0 20px; font-size:24px; line-height:1.3;">
                  Verify your email
                </h1>

                <p style="margin:0 0 16px; font-size:16px; line-height:1.6;">
                  Hello ${safeName},
                </p>

                <p style="margin:0 0 24px; font-size:16px; line-height:1.6;">
                  Thanks for creating an account. Confirm your email address
                  to complete your registration.
                </p>

                <table
                  role="presentation"
                  cellspacing="0"
                  cellpadding="0"
                  border="0"
                  style="margin:0 0 24px;"
                >
                  <tr>
                    <td
                      align="center"
                      style="background-color:#680007; border-radius:6px;"
                    >
                      <a
                        href="${safeUrl}"
                        style="display:inline-block; padding:14px 22px; color:#ffffff; font-size:16px; font-weight:bold; text-decoration:none;"
                      >
                        Verify email address
                      </a>
                    </td>
                  </tr>
                </table>

                <p style="margin:0 0 12px; font-size:14px; line-height:1.6;">
                  ${expiryMessage}
                </p>

                <p style="margin:0 0 20px; font-size:14px; line-height:1.6;">
                  If the button doesn't work, copy and paste this link into
                  your browser:
                </p>

                <p style="margin:0 0 24px; font-size:13px; line-height:1.6; overflow-wrap:anywhere; word-break:break-word;">
                  <a href="${safeUrl}" style="color:#680007;">
                    ${safeUrl}
                  </a>
                </p>

                <p style="margin:0; font-size:13px; line-height:1.6; color:#71717a;">
                  ${ignoreMessage}
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();

  return {
    subject,
    text,
    html,
  };
}
