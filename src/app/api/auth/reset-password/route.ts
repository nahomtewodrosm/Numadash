import { NextResponse } from "next/server";
import { resetAdminPassword } from "@/lib/auth";
import { apiError, getClientKey, rateLimit, readJson } from "@/lib/api";
import { resetPasswordSchema, toFieldErrors } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`reset:${getClientKey(request)}`, 8, 15 * 60 * 1000);
    if (limit.limited) {
      return NextResponse.json(
        { error: "Too many attempts. Request a new code later." },
        { status: 429 },
      );
    }

    const parsed = resetPasswordSchema.safeParse(await readJson(request, 8_000));
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Check the reset code and password.",
          fieldErrors: toFieldErrors(parsed.error),
        },
        { status: 422 },
      );
    }

    const result = await resetAdminPassword(
      parsed.data.identifier,
      parsed.data.code,
      parsed.data.newPassword,
    );

    if (!result.ok) {
      return NextResponse.json(
        { error: result.reason ?? "Could not reset the password." },
        { status: 400 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
