import { NextResponse } from "next/server";
import { apiError, readJson, requireAdmin, unauthorized } from "@/lib/api";
import { createProduct, getAllProducts, getPublicProducts } from "@/lib/products";
import { isMongoConfigured } from "@/lib/mongodb";
import { productInputSchema, toFieldErrors } from "@/lib/validation";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const wantsAll = url.searchParams.get("all") === "1";
  const category = url.searchParams.get("category") ?? undefined;
  const sortParam = url.searchParams.get("sort");
  const sort =
    sortParam === "price-asc" || sortParam === "price-desc"
      ? sortParam
      : "newest";
  const limit = Math.min(
    Math.max(Number(url.searchParams.get("limit") ?? 100), 1),
    200,
  );

  if (!isMongoConfigured()) {
    return NextResponse.json(
      {
        products: [],
        configured: false,
        notice:
          "MongoDB is not configured. Add MONGODB_URI to .env and restart.",
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    if (wantsAll) {
      const admin = await requireAdmin(request);
      if (!admin) return unauthorized();
      const products = await getAllProducts();
      return NextResponse.json(
        { products, configured: true },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const products = await getPublicProducts({ category, sort, limit });
    return NextResponse.json(
      { products, configured: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return unauthorized();

  try {
    const parsed = productInputSchema.safeParse(await readJson(request, 14_000_000));
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Some product details need fixing.",
          fieldErrors: toFieldErrors(parsed.error),
        },
        { status: 422 },
      );
    }

    const product = await createProduct(parsed.data);
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
