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

export interface AccountExistsEmailInput {
  name: string;
  loginUrl: string;
  resetPasswordUrl: string;
}

export interface EmailTemplate {
  subject: string;
  text: string;
  html: string;
}

export function accountExistsEmailTemplate(
  input: AccountExistsEmailInput,
): EmailTemplate {
  const name = input.name.trim();
  const loginUrl = input.loginUrl;
  const resetPasswordUrl = input.resetPasswordUrl;

  const subject = "Security notification: Registration attempt with your email";

  const text = [
    `Hello ${name},`,
    "",
    "Someone recently attempted to create a new account using your email address.",
    "Since you already have an active, verified account with us, no new account was created.",
    "",
    "If this was you:",
    `- You can log in to your account: ${loginUrl}`,
    `- If you forgot your password, you can reset it: ${resetPasswordUrl}`,
    "",
    "If you did not attempt this:",
    "You can safely ignore this email. Your password and account remain secure. No action is required unless you suspect unauthorized access.",
  ].join("\n");

  const safeName = escapeHtml(name);
  const safeLoginUrl = escapeHtml(loginUrl);
  const safeResetUrl = escapeHtml(resetPasswordUrl);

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
            style="max-width:560px; background-color:#ffffff; border-radius:12px; border:1px solid #e4e4e7;"
          >
            <tr>
              <td style="padding:32px 24px;">
                <h1 style="margin:0 0 16px; font-size:22px; line-height:1.3; color:#18181b;">
                  Security Notification
                </h1>
                <p style="margin:0 0 16px; font-size:15px; line-height:1.6; color:#3f3f46;">
                  Hello <strong>${safeName}</strong>,
                </p>
                <p style="margin:0 0 16px; font-size:15px; line-height:1.6; color:#3f3f46;">
                  Someone recently attempted to create a new account using your email address. Because you already have an active, verified account with us, a new account was not created.
                </p>

                <div style="margin:20px 0; padding:16px; background-color:#f8fafc; border-left:4px solid #0284c7; border-radius:4px;">
                  <p style="margin:0 0 8px; font-size:14px; font-weight:bold; color:#0f172a;">
                    Was this you?
                  </p>
                  <p style="margin:0; font-size:14px; line-height:1.5; color:#475569;">
                    If you were trying to sign in or forgot your password, you can use the options below:
                  </p>
                </div>

                <div style="margin:24px 0; text-align:center;">
                  <a
                    href="${safeLoginUrl}"
                    style="display:inline-block; background-color:#0284c7; color:#ffffff; padding:12px 22px; border-radius:6px; font-size:14px; font-weight:600; text-decoration:none; margin-right:8px; margin-bottom:8px;"
                  >
                    Log In
                  </a>
                  <a
                    href="${safeResetUrl}"
                    style="display:inline-block; background-color:#e2e8f0; color:#0f172a; padding:12px 20px; border-radius:6px; font-size:14px; font-weight:600; text-decoration:none; margin-bottom:8px;"
                  >
                    Reset Password
                  </a>
                </div>

                <hr style="border:none; border-top:1px solid #e4e4e7; margin:24px 0;" />

                <p style="margin:0; font-size:13px; line-height:1.5; color:#71717a;">
                  <strong>Didn't make this request?</strong> You can safely ignore this email. Your password and account details remain secure.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
  `.trim();

  return { subject, text, html };
}

