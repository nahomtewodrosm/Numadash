import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  authenticateAdmin,
  signAdminToken,
} from "@/lib/auth";
import { apiError, getClientKey, rateLimit, readJson } from "@/lib/api";
import { loginSchema, toFieldErrors } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const limit = rateLimit(
      `login:${getClientKey(request)}`,
      10,
      10 * 60 * 1000,
    );
    if (limit.limited) {
      return NextResponse.json(
        { error: "Too many sign-in attempts. Try again in a few minutes." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
      );
    }

    const parsed = loginSchema.safeParse(await readJson(request, 8_000));
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Check your email and password.",
          fieldErrors: toFieldErrors(parsed.error),
        },
        { status: 422 },
      );
    }

    const session = await authenticateAdmin(
      parsed.data.identifier,
      parsed.data.password,
    );
    if (!session) {
      return NextResponse.json(
        { error: "That email and password do not match." },
        { status: 401 },
      );
    }

    const token = await signAdminToken(session.email);
    const response = NextResponse.json({ admin: session });
    response.cookies.set(ADMIN_COOKIE, token, adminCookieOptions);
    return response;
  } catch (error) {
    return apiError(error);
  }
}
