import { NextResponse } from "next/server";
import { apiError, readJson, requireAdmin, unauthorized } from "@/lib/api";
import { replyToContactMessage } from "@/lib/contact";
import { replySchema, toFieldErrors } from "@/lib/validation";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin(request);
  if (!admin) return unauthorized();

  try {
    const { id } = await params;
    const parsed = replySchema.safeParse(await readJson(request, 8_000));
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Write a reply first.",
          fieldErrors: toFieldErrors(parsed.error),
        },
        { status: 422 },
      );
    }

    const message = await replyToContactMessage(id, parsed.data.reply);
    if (!message) {
      return NextResponse.json({ error: "Message not found." }, { status: 404 });
    }

    return NextResponse.json({ message });
  } catch (error) {
    return apiError(error);
  }
}
