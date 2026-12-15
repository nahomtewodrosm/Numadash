import { connectToDatabase } from "@/lib/mongodb";
import { ProductModel, type ProductRecord } from "@/models/Product";
import { slugify } from "@/lib/format";
import type { Product } from "@/types/catalog";
import type { z } from "zod";
import type { productInputSchema } from "@/lib/validation";

export type ProductInput = z.infer<typeof productInputSchema>;

type LeanProduct = ProductRecord & { _id: unknown };

export function serializeProduct(record: LeanProduct): Product {
  return {
    id: String(record._id),
    name: record.name,
    slug: record.slug,
    category: record.category,
    description: record.description ?? "",
    price: record.price,
    compareAtPrice: record.compareAtPrice ?? null,
    images: record.images ?? [],
    stock: record.stock ?? 0,
    deliveryOptions: (record.deliveryOptions ?? []).map((option) => ({
      id: option.id,
      label: option.label,
      fee: option.fee,
      estimate: option.estimate ?? "",
    })),
    specs: (record.specs ?? []).map((spec) => ({
      label: spec.label,
      value: spec.value,
    })),
    featured: Boolean(record.featured),
    active: Boolean(record.active),
    createdAt: new Date(record.createdAt).toISOString(),
    updatedAt: new Date(record.updatedAt).toISOString(),
  };
}

export async function getPublicProducts(options?: {
  category?: string;
  sort?: "newest" | "price-asc" | "price-desc";
  limit?: number;
  featuredOnly?: boolean;
}): Promise<Product[]> {
  await connectToDatabase();

  const query: Record<string, unknown> = { active: true };
  if (options?.category) query.category = options.category;
  if (options?.featuredOnly) query.featured = true;

  const sort: Record<string, 1 | -1> =
    options?.sort === "price-asc"
      ? { price: 1, createdAt: -1 }
      : options?.sort === "price-desc"
        ? { price: -1, createdAt: -1 }
        : { featured: -1, createdAt: -1 };

  let request = ProductModel.find(query).sort(sort).lean();
  if (options?.limit) request = request.limit(options.limit);

  const records = (await request.exec()) as unknown as LeanProduct[];
  return records.map(serializeProduct);
}

export async function getAllProducts(): Promise<Product[]> {
  await connectToDatabase();
  const records = (await ProductModel.find()
    .sort({ createdAt: -1 })
    .lean()
    .exec()) as unknown as LeanProduct[];
  return records.map(serializeProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  await connectToDatabase();
  const record = (await ProductModel.findOne({ slug })
    .lean()
    .exec()) as unknown as LeanProduct | null;
  return record ? serializeProduct(record) : null;
}

export async function getProductById(id: string): Promise<Product | null> {
  await connectToDatabase();
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;
  const record = (await ProductModel.findById(id)
    .lean()
    .exec()) as unknown as LeanProduct | null;
  return record ? serializeProduct(record) : null;
}

async function uniqueSlug(
  name: string,
  provided: string,
  excludeId?: string,
): Promise<string> {
  const base = slugify(provided || name) || `product-${Date.now()}`;
  let candidate = base;
  let suffix = 2;

  while (true) {
    const query: Record<string, unknown> = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await ProductModel.exists(query);
    if (!exists) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}

function normalizeImages(images: string[]): string[] {
  return images.map((image) => image.trim()).filter(Boolean).slice(0, 5);
}

function normalizeDelivery(
  options: ProductInput["deliveryOptions"],
): ProductRecord["deliveryOptions"] {
  return options.map((option, index) => ({
    id: option.id || `delivery-${index + 1}`,
    label: option.label,
    fee: option.fee,
    estimate: option.estimate ?? "",
  }));
}

export async function createProduct(input: ProductInput): Promise<Product> {
  await connectToDatabase();
  const created = await ProductModel.create({
    name: input.name,
    slug: await uniqueSlug(input.name, input.slug),
    category: input.category,
    description: input.description,
    price: input.price,
    compareAtPrice: input.compareAtPrice ?? null,
    images: normalizeImages(input.images),
    stock: input.stock,
    deliveryOptions: normalizeDelivery(input.deliveryOptions),
    specs: input.specs,
    featured: input.featured,
    active: input.active,
  });
  return serializeProduct(created.toObject() as LeanProduct);
}

export async function updateProduct(
  id: string,
  input: ProductInput,
): Promise<Product | null> {
  await connectToDatabase();
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;

  const updated = await ProductModel.findByIdAndUpdate(
    id,
    {
      $set: {
        name: input.name,
        slug: await uniqueSlug(input.name, input.slug, id),
        category: input.category,
        description: input.description,
        price: input.price,
        compareAtPrice: input.compareAtPrice ?? null,
        images: normalizeImages(input.images),
        stock: input.stock,
        deliveryOptions: normalizeDelivery(input.deliveryOptions),
        specs: input.specs,
        featured: input.featured,
        active: input.active,
      },
    },
    { new: true, runValidators: true },
  )
    .lean()
    .exec();

  return updated ? serializeProduct(updated as unknown as LeanProduct) : null;
}

export async function deleteProduct(id: string): Promise<boolean> {
  await connectToDatabase();
  if (!/^[a-f0-9]{24}$/i.test(id)) return false;
  const result = await ProductModel.findByIdAndDelete(id).exec();
  return Boolean(result);
}

export async function getProductCategories(): Promise<string[]> {
  await connectToDatabase();
  const values = await ProductModel.distinct("category", { active: true }).exec();
  return values.filter(Boolean).sort();
}
