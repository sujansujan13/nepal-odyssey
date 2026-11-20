interface PasswordResetEmailInput {
  name: string;
  resetUrl: string;
}

export function passwordResetEmailTemplate(input: PasswordResetEmailInput) {
  const subject = "Reset your password";
  const text = `Hello ${input.name},\n\nYou requested a password reset. Click the link below to set a new password:\n${input.resetUrl}\n\nThis link will expire in 15 minutes.\nIf you did not make this request, you can safely ignore this email.`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 20px;">
      <h2>Password Reset Request</h2>
      <p>Hello ${input.name},</p>
      <p>We received a request to reset your password. Click the button below to choose a new password:</p>
      <p style="margin: 24px 0;">
        <a href="${input.resetUrl}" style="background-color: #0284c7; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
          Reset Password
        </a>
      </p>
      <p style="color: #64748b; font-size: 14px;">This link will expire in <strong>15 minutes</strong>.</p>
      <p style="color: #64748b; font-size: 14px;">If you didn't request a password reset, please ignore this email or contact support if you have concerns.</p>
    </div>
  `;

  return { subject, text, html };
}
