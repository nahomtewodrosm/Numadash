import { NextResponse } from "next/server";
import {
  apiError,
  readJson,
  requireAdmin,
  unauthorized,
} from "@/lib/api";
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/products";
import { productInputSchema, toFieldErrors } from "@/lib/validation";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    if (!product.active) {
      const admin = await requireAdmin(request);
      if (!admin) {
        return NextResponse.json(
          { error: "Product not found." },
          { status: 404 },
        );
      }
    }

    return NextResponse.json(
      { product },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin(request);
  if (!admin) return unauthorized();

  try {
    const { id } = await params;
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

    const product = await updateProduct(id, parsed.data);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin(request);
  if (!admin) return unauthorized();

  try {
    const { id } = await params;
    const deleted = await deleteProduct(id);
    if (!deleted) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
