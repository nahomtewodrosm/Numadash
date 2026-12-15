import { NextResponse } from "next/server";
import { apiError, requireAdmin, unauthorized } from "@/lib/api";
import { getAdminStats } from "@/lib/stats";
import { isMongoConfigured } from "@/lib/mongodb";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return unauthorized();

  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MongoDB is not configured." },
      { status: 503 },
    );
  }

  try {
    const stats = await getAdminStats();
    return NextResponse.json(
      { stats },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
