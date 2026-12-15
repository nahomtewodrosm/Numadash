import { NextResponse } from "next/server";
import {
  apiError,
  getClientKey,
  rateLimit,
  readJson,
  requireAdmin,
  unauthorized,
} from "@/lib/api";
import { createOrder, getOrders } from "@/lib/orders";
import { isMongoConfigured } from "@/lib/mongodb";
import { orderInputSchema, toFieldErrors } from "@/lib/validation";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return unauthorized();

  try {
    const orders = await getOrders();
    return NextResponse.json(
      { orders },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const limit = rateLimit(
      `order:${getClientKey(request)}`,
      20,
      10 * 60 * 1000,
    );
    if (limit.limited) {
      return NextResponse.json(
        { error: "Too many order attempts. Wait a moment and try again." },
        { status: 429 },
      );
    }

    if (!isMongoConfigured()) {
      return NextResponse.json(
        {
          error:
            "The shop database is not connected yet. Add MONGODB_URI to .env.",
        },
        { status: 503 },
      );
    }

    const parsed = orderInputSchema.safeParse(await readJson(request, 64_000));
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Check your contact details and cart.",
          fieldErrors: toFieldErrors(parsed.error),
        },
        { status: 422 },
      );
    }

    const result = await createOrder(parsed.data);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    return NextResponse.json(
      {
        orderNumber: result.order.orderNumber,
        order: result.order,
      },
      { status: 201 },
    );
  } catch (error) {
    return apiError(error);
  }
}
