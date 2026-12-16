import mongoose from "mongoose";

interface MongooseCache {
  connection: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __habeshaMongoose: MongooseCache | undefined;
}

const cache: MongooseCache =
  globalThis.__habeshaMongoose ?? { connection: null, promise: null };

if (process.env.NODE_ENV !== "production") {
  globalThis.__habeshaMongoose = cache;
}

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

/**
 * Prefer an explicit MONGODB_DB, then the database named in the URI, then the
 * project default. This prevents Atlas cluster URIs without a path from
 * silently writing into the shared `test` database.
 */
export function getDatabaseName(): string | null {
  if (!process.env.MONGODB_URI) return null;
  if (process.env.MONGODB_DB) return process.env.MONGODB_DB;

  try {
    const url = new URL(process.env.MONGODB_URI);
    const fromUri = url.pathname.replace(/^\//, "");
    return fromUri || "habesha-iron";
  } catch {
    return "habesha-iron";
  }
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      "MONGODB_URI is not configured. Add it to .env and restart the server.",
    );
  }

  if (cache.connection) return cache.connection;

  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, {
      dbName: getDatabaseName() ?? "habesha-iron",
      bufferCommands: false,
      serverSelectionTimeoutMS: 3_000,
      connectTimeoutMS: 3_000,
      maxPoolSize: 10,
    });
  }

  try {
    cache.connection = await cache.promise;
    return cache.connection;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
}
