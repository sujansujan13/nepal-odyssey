import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "./logger.js";

let connectionPromise: Promise<typeof mongoose> | null = null;

export async function connectDatabase(): Promise<void> {
  // If readyState === 1, MongoDB is already connected.
  if (mongoose.connection.readyState === 1) {
    return;
  }

  // Imagine two requests trigger database initialization at nearly the same time. Without storing the promise, both could initiate separate connection attempts.
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(env.MONGO_URI).catch((error) => {
      connectionPromise = null;
      throw error;
    });
  }

  await connectionPromise;

  logger.info("MongoDB connected successfully");
}
