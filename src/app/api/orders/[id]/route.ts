import { NextResponse } from "next/server";
import { apiError, readJson, requireAdmin, unauthorized } from "@/lib/api";
import { updateOrderStatus } from "@/lib/orders";
import { orderStatusSchema, toFieldErrors } from "@/lib/validation";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin(request);
  if (!admin) return unauthorized();

  try {
    const { id } = await params;
    const parsed = orderStatusSchema.safeParse(await readJson(request, 8_000));
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Pick a valid order status.",
          fieldErrors: toFieldErrors(parsed.error),
        },
        { status: 422 },
      );
    }

    const result = await updateOrderStatus(id, parsed.data.status);
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    return NextResponse.json({ order: result.order });
  } catch (error) {
    return apiError(error);
  }
}
