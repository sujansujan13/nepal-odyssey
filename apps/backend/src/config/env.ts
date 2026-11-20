import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  PORT: z.coerce.number().int().positive().default(5000),

  MONGO_URI: z.string().min(1),
  FRONTEND_URL: z.url(),

  EMAIL_PROVIDER: z.enum(["nodemailer", "resend"]).default("nodemailer"),

  EMAIL_FROM: z.string().min(1),

  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),

  RESEND_API_KEY: z.string().optional(),
  ACCESS_TOKEN_SECRET: z.string().min(1),
  REFRESH_TOKEN_SECRET: z.string().min(1),

  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GOOGLE_CALLBACK_URL: z.string().optional(),

  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  GITHUB_CALLBACK_URL: z.string().optional(),

  INITIAL_ADMIN_EMAIL: z.string().email().optional(),

  STORAGE_PROVIDER: z.enum(["local", "cloudinary"]).default("local"),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
});

export const env = envSchema.parse(process.env);

if (
  env.EMAIL_PROVIDER === "nodemailer" &&
  (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS)
) {
  throw new Error("SMTP configuration is incomplete");
}

if (env.EMAIL_PROVIDER === "resend" && !env.RESEND_API_KEY) {
  throw new Error("RESEND_API_KEY is required");
}

if (
  env.STORAGE_PROVIDER === "cloudinary" &&
  (!env.CLOUDINARY_CLOUD_NAME ||
    !env.CLOUDINARY_API_KEY ||
    !env.CLOUDINARY_API_SECRET)
) {
  throw new Error(
    "Cloudinary configuration is incomplete: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are required when STORAGE_PROVIDER=cloudinary",
  );
}

const frontendUrlObj = new URL(env.FRONTEND_URL);
const isLocalhost =
  frontendUrlObj.hostname === "localhost" ||
  frontendUrlObj.hostname === "127.0.0.1";

if (
  env.NODE_ENV === "production" &&
  !isLocalhost &&
  frontendUrlObj.protocol !== "https:"
) {
  throw new Error("FRONTEND_URL must use HTTPS in production");
}
