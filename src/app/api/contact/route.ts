import { NextResponse } from "next/server";
import {
  apiError,
  getClientKey,
  rateLimit,
  readJson,
  requireAdmin,
  unauthorized,
} from "@/lib/api";
import {
  createContactMessage,
  getContactMessages,
} from "@/lib/contact";
import { isMongoConfigured } from "@/lib/mongodb";
import { contactInputSchema, toFieldErrors } from "@/lib/validation";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return unauthorized();

  try {
    const messages = await getContactMessages();
    return NextResponse.json(
      { messages },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const limit = rateLimit(
      `contact:${getClientKey(request)}`,
      6,
      10 * 60 * 1000,
    );
    if (limit.limited) {
      return NextResponse.json(
        { error: "You just sent a message. Give us a moment to reply." },
        { status: 429 },
      );
    }

    if (!isMongoConfigured()) {
      return NextResponse.json(
        {
          error:
            "The message database is not connected yet. Add MONGODB_URI to .env.",
        },
        { status: 503 },
      );
    }

    const parsed = contactInputSchema.safeParse(await readJson(request, 16_000));
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Check the message fields.",
          fieldErrors: toFieldErrors(parsed.error),
        },
        { status: 422 },
      );
    }

    const message = await createContactMessage(parsed.data);
    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
