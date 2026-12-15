import { NextResponse } from "next/server";
import {
  changeAdminPassword,
  getAdminSessionFromRequest,
} from "@/lib/auth";
import { apiError, getClientKey, rateLimit, readJson } from "@/lib/api";
import { changePasswordSchema, toFieldErrors } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const limit = rateLimit(
      `change-password:${getClientKey(request)}`,
      8,
      10 * 60 * 1000,
    );
    if (limit.limited) {
      return NextResponse.json(
        { error: "Too many attempts. Try again shortly." },
        { status: 429 },
      );
    }

    const session = await getAdminSessionFromRequest(request);
    const parsed = changePasswordSchema.safeParse(await readJson(request, 8_000));
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Check the password fields.",
          fieldErrors: toFieldErrors(parsed.error),
        },
        { status: 422 },
      );
    }

    const identifier = session?.email ?? parsed.data.identifier;
    const result = await changeAdminPassword(
      identifier,
      parsed.data.currentPassword,
      parsed.data.newPassword,
    );

    if (!result.ok) {
      return NextResponse.json(
        { error: result.reason ?? "Could not change the password." },
        { status: 400 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
