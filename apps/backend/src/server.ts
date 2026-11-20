import mongoose from "mongoose";

import app from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

async function bootstrap() {
  // 1. Connect to MongoDB first.
  await connectDatabase();

  // 2. Start the Express server after DB connection succeeds.
  const server = app.listen(env.PORT, () => {
    logger.info(`API listening on port ${env.PORT}`);
  });

  // Prevent shutdown from running multiple times.
  let isShuttingDown = false;

  // 3. Gracefully shut down the application.
  const shutdown = (signal: string) => {
    if (isShuttingDown) {
      return;
    }

    isShuttingDown = true;

    logger.info({ signal }, "Graceful shutdown started");

    // Stop accepting new HTTP connections.
    server.close(async (error) => {
      if (error) {
        logger.error({ err: error }, "HTTP server shutdown failed");
        process.exitCode = 1;
      }

      try {
        // Close the MongoDB connection.
        await mongoose.disconnect();

        logger.info("MongoDB disconnected successfully");
      } catch (error) {
        logger.error({ err: error }, "MongoDB disconnection failed");
        process.exitCode = 1;
      }
    });
  };

  // 4. Listen for operating-system shutdown signals.
  process.once("SIGTERM", () => shutdown("SIGTERM"));
  process.once("SIGINT", () => shutdown("SIGINT"));
}

// 5. Handle startup failures.
bootstrap().catch(async (error: unknown) => {
  logger.fatal({ err: error }, "Application startup failed");

  try {
    await mongoose.disconnect();
  } catch (disconnectError) {
    logger.error(
      { err: disconnectError },
      "MongoDB cleanup after startup failure failed",
    );
  }

  process.exitCode = 1;
});
