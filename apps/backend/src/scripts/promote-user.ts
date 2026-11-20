/**
 * ==============================================================================
 * CLI Script: User Role Promotion (Admin / Superadmin)
 * ==============================================================================
 * Promotes a specified user to 'admin' or 'superadmin' and invalidates all active
 * sessions, forcing a clean login/refresh with updated JWT claims & permissions.
 *
 * HOW TO USE:
 *
 * 1. Local Development (from monorepo root or backend):
 *    $ pnpm admin:promote user@example.com
 *    $ pnpm admin:promote user@example.com --role=superadmin
 *    $ pnpm --filter backend admin:promote user@example.com superadmin
 *
 * 2. Production Cloud Platforms (Railway, Render, Fly.io, Heroku):
 *    $ node dist/scripts/promote-user.js user@example.com --role=superadmin
 * ==============================================================================
 */

import mongoose from "mongoose";
import { z } from "zod";
import { ROLES, type Role } from "@starter/types";
import { User } from "../features/auth/models/user.model.js";
import { Session } from "../features/auth/models/session.model.js";
import { connectDatabase } from "../config/database.js";

const emailSchema = z
  .string()
  .trim()
  .email("Please provide a valid email address");

async function run() {
  const args = process.argv.slice(2);
  const targetEmail = args[0];

  // Detect optional role argument: either 2nd positional arg or --role=value
  const roleFlag = args.find((a) => a.startsWith("--role="))?.split("=")[1];
  const positionalRole =
    args[1] && !args[1].startsWith("--") ? args[1] : undefined;
  const requestedRole = (
    roleFlag ||
    positionalRole ||
    ROLES.ADMIN
  ).toLowerCase();

  if (!targetEmail) {
    console.error(
      "\x1b[31m%s\x1b[0m",
      "\n❌ Error: Missing target user email.\n",
    );
    console.log("Usage:");
    console.log("  pnpm admin:promote <email> [--role=admin|superadmin]");
    console.log("  node dist/scripts/promote-user.js <email> [superadmin]\n");
    console.log("Examples:");
    console.log("  pnpm admin:promote dev@example.com");
    console.log("  pnpm admin:promote owner@example.com --role=superadmin\n");
    process.exit(1);
  }

  const validRoles = [ROLES.ADMIN, ROLES.SUPERADMIN];
  if (!validRoles.includes(requestedRole as any)) {
    console.error(
      "\x1b[31m%s\x1b[0m",
      `\n❌ Invalid role "${requestedRole}". Allowed roles: ${validRoles.join(", ")}\n`,
    );
    process.exit(1);
  }

  const parseResult = emailSchema.safeParse(targetEmail);
  if (!parseResult.success) {
    console.error(
      "\x1b[31m%s\x1b[0m",
      `\n❌ Validation Error: ${parseResult.error.issues[0]?.message}\n`,
    );
    process.exit(1);
  }

  const normalizedEmail = parseResult.data.toLowerCase();

  try {
    // 1. Establish MongoDB connection
    await connectDatabase();

    // 2. Find target user
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      console.error(
        "\x1b[31m%s\x1b[0m",
        `\n❌ User not found with email: "${normalizedEmail}".`,
      );
      console.log(
        "Please ensure the user has already registered before promoting.\n",
      );
      await mongoose.disconnect();
      process.exit(1);
    }

    // 3. Check if user already possesses the requested role
    if (user.role === requestedRole) {
      console.log(
        "\x1b[33m%s\x1b[0m",
        `\nℹ️  User "${user.name}" (${user.email}) is ALREADY a "${requestedRole}". No changes were made.\n`,
      );
      await mongoose.disconnect();
      process.exit(0);
    }

    // 4. Update role
    const previousRole = user.role;
    user.role = requestedRole as Role;
    await user.save();

    // 5. Invalidate active sessions so old access/refresh tokens cannot be used
    const sessionRevocation = await Session.deleteMany({ userId: user._id });

    // 6. Output success report
    console.log(
      "\x1b[32m%s\x1b[0m",
      `\n✔ User successfully updated to ${requestedRole.toUpperCase()}!\n`,
    );
    console.log("--------------------------------------------------");
    console.log(`  Name:             ${user.name}`);
    console.log(`  Email:            ${user.email}`);
    console.log(`  Previous Role:    ${previousRole}`);
    console.log(`  New Role:         ${user.role}`);
    console.log(
      `  Sessions Revoked: ${sessionRevocation.deletedCount} (user must re-login to obtain updated JWT)`,
    );
    console.log("--------------------------------------------------\n");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(
      "\x1b[31m%s\x1b[0m",
      "\n❌ Unexpected failure during promotion:\n",
      error,
    );
    try {
      await mongoose.disconnect();
    } catch {
      // Ignore disconnect errors on fatal failure
    }
    process.exit(1);
  }
}

run();
