import { NextResponse } from "next/server";
import { getAdminSessionFromRequest, type AdminSession } from "@/lib/auth";

const buckets = new Map<string, { count: number; resetAt: number }>();

export function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") ?? "local";
}

export function rateLimit(
  key: string,
  max: number,
  windowMs: number,
): { limited: boolean; retryAfter: number } {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { limited: false, retryAfter: 0 };
  }

  bucket.count += 1;
  return {
    limited: bucket.count > max,
    retryAfter: Math.ceil((bucket.resetAt - now) / 1000),
  };
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function readJson(
  request: Request,
  maxBytes = 8_000_000,
): Promise<unknown> {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > maxBytes) {
    throw new ApiError(413, "That request is too large.");
  }

  let text: string;
  try {
    text = await request.text();
  } catch {
    throw new ApiError(400, "Could not read the request body.");
  }

  if (text.length > maxBytes) {
    throw new ApiError(413, "That request is too large.");
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError(400, "Request body must be valid JSON.");
  }
}

export function apiError(error: unknown): NextResponse {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error("API error", error);
  return NextResponse.json(
    { error: "Something went wrong on our side. Please try again." },
    { status: 500 },
  );
}

export async function requireAdmin(
  request: Request,
): Promise<AdminSession | null> {
  return getAdminSessionFromRequest(request);
}

export function unauthorized(): NextResponse {
  return NextResponse.json(
    { error: "You need to sign in as the admin first." },
    { status: 401 },
  );
}
