import { NextResponse } from "next/server";
import { requestPasswordReset } from "@/lib/auth";
import { apiError, getClientKey, rateLimit, readJson } from "@/lib/api";
import { forgotPasswordSchema, toFieldErrors } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const limit = rateLimit(
      `forgot:${getClientKey(request)}`,
      5,
      15 * 60 * 1000,
    );
    if (limit.limited) {
      return NextResponse.json(
        { error: "Too many requests. Try again in a few minutes." },
        { status: 429 },
      );
    }

    const parsed = forgotPasswordSchema.safeParse(await readJson(request, 8_000));
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Enter the admin email.",
          fieldErrors: toFieldErrors(parsed.error),
        },
        { status: 422 },
      );
    }

    const result = await requestPasswordReset(parsed.data.identifier);

    return NextResponse.json({
      ok: true,
      message:
        "If that admin email exists, a 6-digit reset code has been sent to the workshop Telegram.",
      devCode: result.devCode,
    });
  } catch (error) {
    return apiError(error);
  }
}
