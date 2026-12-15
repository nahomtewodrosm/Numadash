import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { getOrderByNumber } from "@/lib/orders";
import { getAdminSessionFromRequest } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const number = new URL(request.url).searchParams
      .get("number")
      ?.trim()
      .toUpperCase();

    if (!number) {
      return NextResponse.json(
        { error: "Order number is required." },
        { status: 400 },
      );
    }

    const order = await getOrderByNumber(number);

    const admin = await getAdminSessionFromRequest(request);
    if (
      !order ||
      (!admin &&
        !["pending", "confirmed", "packaged", "sent", "delivered"].includes(
          order.status,
        ))
    ) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json(
      { order },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
