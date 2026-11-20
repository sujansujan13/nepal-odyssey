If you want to use only Nodemailer, your `nodemailer.provider.ts` can stay almost exactly as it is. You don't need the provider factory file or any Resend-related code.

### `src/features/email/nodemailer.provider.ts`

```ts
import nodemailer from "nodemailer";
import { env } from "../../../config/env";
import type { EmailProvider, SendEmailInput } from "./email.types";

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
    requireTLS: SMTP_PORT !== 465,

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
```

### What else should you change?

1\. Remove the factory file

You no longer need `email.provider.ts`, which selected between Nodemailer and Resend.

2\. Update your email service

Import Nodemailer directly:

```ts
import { nodemailerProvider } from "./nodemailer.provider";
```

Then send an email through:

```ts
await nodemailerProvider.send({
  to: user.email,
  subject: "Verify your email",
  text: "Click the link to verify your email.",
  html: "<p>Click the link to verify your email.</p>",
});
```

3\. Simplify your `.env`

```ts
EMAIL_PROVIDER=nodemailer
EMAIL_FROM="Your App <noreply@yourdomain.com>"

SMTP_HOST=smtp.your-provider.com
SMTP_PORT=587
SMTP_USER=your-smtp-username
SMTP_PASS=your-smtp-password
```

Replace the SMTP placeholders with the credentials provided by your email service. Your sender address must also be authorized by that provider.

Important: Port `587` normally uses STARTTLS, while port `465` uses implicit TLS. The code configures both. `requireTLS: SMTP_PORT !== 465` assumes that every non-465 port should require STARTTLS, so adjust it if your SMTP provider uses a different configuration.

That's it — your email verification feature can now use Nodemailer exclusively.