/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import {
  ArrowUpRight,
  CloseIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/ui/Icons";
import { categories as baseCategories } from "@/lib/site";
import type { Product, ProductSpec } from "@/types/catalog";

interface DeliveryDraft {
  key: string;
  id: string;
  label: string;
  fee: string;
  estimate: string;
}

interface SpecDraft extends ProductSpec {
  key: string;
}

interface ProductFormState {
  name: string;
  slug: string;
  category: string;
  description: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  featured: boolean;
  active: boolean;
}

const DEFAULT_DELIVERY: DeliveryDraft[] = [
  {
    key: "row-0",
    id: "pickup",
    label: "Workshop pickup — Merkato",
    fee: "0",
    estimate: "Ready in 24 hours",
  },
  {
    key: "row-1",
    id: "addis-delivery",
    label: "Addis Ababa delivery",
    fee: "500",
    estimate: "1–2 working days",
  },
  {
    key: "row-2",
    id: "nationwide",
    label: "Nationwide courier",
    fee: "1200",
    estimate: "3–5 working days",
  },
];

function initialForm(product?: Product): ProductFormState {
  return {
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    category: product?.category ?? "",
    description: product?.description ?? "",
    price: product ? String(product.price) : "",
    compareAtPrice:
      product?.compareAtPrice != null ? String(product.compareAtPrice) : "",
    stock: product ? String(product.stock) : "0",
    featured: product?.featured ?? false,
    active: product?.active ?? true,
  };
}

async function fileToDataUrl(file: File): Promise<string> {
  const maxSide = 1400;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is unavailable.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    return canvas.toDataURL("image/jpeg", 0.82);
  } catch {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Could not read that image."));
      reader.readAsDataURL(file);
    });
  }
}

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 border-b border-line py-3 last:border-0">
      <span>
        <span className="block font-mono text-[9px] tracking-[0.1em] text-ink-soft uppercase">
          {label}
        </span>
        <span className="mt-1 block text-[11px] leading-5 text-muted">
          {description}
        </span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span className="relative mt-0.5 h-5 w-9 shrink-0 rounded-full border border-line bg-paper-deep transition-colors peer-checked:border-acid peer-checked:bg-acid">
        <span className="absolute top-0.5 left-0.5 size-3.5 rounded-full bg-muted transition-transform peer-checked:translate-x-4 peer-checked:bg-acid-ink" />
      </span>
    </label>
  );
}

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState<ProductFormState>(() => initialForm(product));
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [delivery, setDelivery] = useState<DeliveryDraft[]>(() =>
    product && product.deliveryOptions.length > 0
      ? product.deliveryOptions.map((option, index) => ({
          key: `row-${index}`,
          id: option.id,
          label: option.label,
          fee: String(option.fee),
          estimate: option.estimate,
        }))
      : DEFAULT_DELIVERY,
  );
  const [specs, setSpecs] = useState<SpecDraft[]>(() =>
    product
      ? product.specs.map((spec, index) => ({ ...spec, key: `spec-${index}` }))
      : [{ key: "spec-0", label: "", value: "" }],
  );
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const nextKey = useRef(100);

  const update =
    <K extends keyof ProductFormState>(key: K) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((current) => ({ ...current, [key]: event.target.value }));

  async function uploadFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError("");
    const room = 5 - images.length;
    if (room <= 0) {
      setError("Keep it to 5 images per product.");
      return;
    }
    setUploading(true);
    try {
      const chosen = Array.from(files).slice(0, room);
      const dataUrls = await Promise.all(chosen.map(fileToDataUrl));
      setImages((current) => [...current, ...dataUrls].slice(0, 5));
      toast(
        `${dataUrls.length} image${dataUrls.length === 1 ? "" : "s"} added.`,
        "success",
      );
    } catch (cause) {
      console.error(cause);
      setError("One of those images could not be read.");
    } finally {
      setUploading(false);
    }
  }

  function addImageUrl() {
    const value = imageUrl.trim();
    if (!value) return;
    if (images.length >= 5) {
      setError("Keep it to 5 images per product.");
      return;
    }
    if (!/^(https?:\/\/|\/|data:image\/)/i.test(value)) {
      setError("Use a full https:// URL or a path starting with /.");
      return;
    }
    setImages((current) => [...current, value].slice(0, 5));
    setImageUrl("");
  }

  function addDelivery() {
    const key = `row-${nextKey.current++}`;
    setDelivery((current) => [
      ...current,
      { key, id: `option-${current.length + 1}`, label: "", fee: "0", estimate: "" },
    ]);
  }

  function addSpec() {
    const key = `spec-${nextKey.current++}`;
    setSpecs((current) => [...current, { key, label: "", value: "" }]);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setFieldErrors({});

    const price = Number(form.price);
    const compareAtPrice = form.compareAtPrice.trim()
      ? Number(form.compareAtPrice)
      : null;
    const stock = Number(form.stock);

    if (form.name.trim().length < 2) {
      setFieldErrors({ name: "Give the product a name." });
      return;
    }
    if (form.category.trim().length < 2) {
      setFieldErrors({ category: "Pick a category." });
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setFieldErrors({ price: "Enter a valid price." });
      return;
    }
    if (compareAtPrice != null && (!Number.isFinite(compareAtPrice) || compareAtPrice < 0)) {
      setFieldErrors({ compareAtPrice: "Enter a valid compare-at price." });
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setFieldErrors({ stock: "Enter a whole number of units." });
      return;
    }

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      price,
      compareAtPrice,
      images,
      stock,
      deliveryOptions: delivery
        .filter((option) => option.label.trim())
        .map((option, index) => ({
          id: option.id || `delivery-${index + 1}`,
          label: option.label.trim(),
          fee: Number(option.fee) || 0,
          estimate: option.estimate.trim(),
        })),
      specs: specs
        .filter((spec) => spec.label.trim() && spec.value.trim())
        .map((spec) => ({
          label: spec.label.trim(),
          value: spec.value.trim(),
        })),
      featured: form.featured,
      active: form.active,
    };

    setSaving(true);
    try {
      const response = await fetch(
        product ? `/api/products/${product.id}` : "/api/products",
        {
          method: product ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok) {
        setError(data.error ?? "Could not save the product.");
        setFieldErrors(data.fieldErrors ?? {});
        toast(data.error ?? "Could not save the product.", "error");
        return;
      }

      toast(product ? "Product updated." : "Product added to the shop.", "success");
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      toast("Network error. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function removeProduct() {
    if (!product) return;
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) {
      return;
    }
    setDeleting(true);
    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        toast(data.error ?? "Could not delete the product.", "error");
        return;
      }
      toast("Product deleted.", "success");
      router.push("/admin/products");
      router.refresh();
    } catch {
      toast("Network error. Please try again.", "error");
    } finally {
      setDeleting(false);
    }
  }

  const fieldError = (key: string) =>
    fieldErrors[key] ? (
      <p className="mt-1.5 text-[10px] text-danger">{fieldErrors[key]}</p>
    ) : null;

  const extraErrors = Object.entries(fieldErrors).filter(
    ([key]) =>
      !["name", "category", "price", "compareAtPrice", "stock"].includes(key),
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="micro flex items-center gap-2 text-muted">
            <Link href="/admin/products" className="transition-colors hover:text-acid">
              Products
            </Link>
            <span className="text-line-strong">/</span>
            {product ? "Edit" : "New"}
          </p>
          <h1 className="display mt-4 max-w-3xl text-[clamp(2.4rem,5.4vw,4.4rem)] leading-[0.78]">
            {product ? (
              <>
                Tune the<span className="text-acid">.</span>{" "}
                <span className="text-stroke">machine.</span>
              </>
            ) : (
              <>
                New on the<span className="text-acid">.</span>{" "}
                <span className="text-stroke">rack.</span>
              </>
            )}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/products" className="btn-ghost h-10">
            Cancel
          </Link>
          <button
            type="submit"
            form="product-form"
            className="btn-acid h-10"
            disabled={saving || uploading}
          >
            {saving ? "Saving…" : product ? "Save changes" : "Add product"}
          </button>
        </div>
      </div>

      <form
        id="product-form"
        onSubmit={onSubmit}
        className="mt-8 grid gap-4 xl:grid-cols-[1.15fr_0.85fr] xl:items-start"
      >
        <div className="space-y-4">
          <section className="border border-line bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="micro text-muted">01 / Identity</p>
                <h2 className="display mt-1 text-2xl">Name &amp; story</h2>
              </div>
              <span className="font-mono text-[8px] tracking-[0.12em] text-muted uppercase">
                Required
              </span>
            </div>

            <div className="mt-5 grid gap-4">
              <div>
                <label htmlFor="p-name" className="label">
                  Product name *
                </label>
                <input
                  id="p-name"
                  className="field"
                  value={form.name}
                  onChange={update("name")}
                  required
                  maxLength={140}
                  placeholder="Habesha Hex Dumbbells 5–50 KG"
                />
                {fieldError("name")}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="p-slug" className="label">
                    Slug (optional)
                  </label>
                  <input
                    id="p-slug"
                    className="field font-mono text-xs"
                    value={form.slug}
                    onChange={update("slug")}
                    maxLength={80}
                    placeholder="auto from name"
                  />
                </div>
                <div>
                  <label htmlFor="p-category" className="label">
                    Category *
                  </label>
                  <input
                    id="p-category"
                    className="field"
                    value={form.category}
                    onChange={update("category")}
                    list="product-categories"
                    required
                    maxLength={80}
                    placeholder="Free Weights"
                  />
                  <datalist id="product-categories">
                    {baseCategories.map((category) => (
                      <option key={category} value={category} />
                    ))}
                  </datalist>
                  {fieldError("category")}
                </div>
              </div>

              <div>
                <label htmlFor="p-description" className="label">
                  Description
                </label>
                <textarea
                  id="p-description"
                  className="field min-h-36 resize-y"
                  value={form.description}
                  onChange={update("description")}
                  maxLength={4000}
                  placeholder="What it is, what it is made of, who it is for…"
                />
                <p className="mt-1.5 text-right font-mono text-[8px] text-muted">
                  {form.description.length} / 4000
                </p>
              </div>
            </div>
          </section>

          <section className="border border-line bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="micro text-muted">02 / Media</p>
                <h2 className="display mt-1 text-2xl">Images</h2>
              </div>
              <span className="font-mono text-[8px] tracking-[0.12em] text-muted uppercase">
                {images.length} / 5
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {images.map((image, index) => (
                <div
                  key={`${image.slice(0, 32)}-${index}`}
                  className="group relative aspect-square overflow-hidden border border-line bg-paper-deep"
                >
                  <img
                    src={image}
                    alt={`Product image ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-1.5 left-1.5 rounded-full border border-line bg-paper/80 px-1.5 py-0.5 font-mono text-[7px] tracking-[0.1em] text-ink-soft uppercase backdrop-blur">
                    {index === 0 ? "Cover" : String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    {index > 0 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setImages((current) => {
                            const next = [...current];
                            const [picked] = next.splice(index, 1);
                            return [picked, ...next];
                          })
                        }
                        className="rounded-full border border-line bg-paper/85 px-2 py-1 font-mono text-[7px] tracking-[0.08em] text-ink-soft uppercase backdrop-blur hover:text-acid"
                      >
                        Cover
                      </button>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setImages((current) =>
                          current.filter((_, itemIndex) => itemIndex !== index),
                        )
                      }
                      className="grid size-6 place-items-center rounded-full border border-line bg-paper/85 text-muted backdrop-blur hover:text-danger"
                      aria-label="Remove image"
                    >
                      <TrashIcon className="size-3" />
                    </button>
                  </div>
                </div>
              ))}

              {images.length < 5 ? (
                <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-line-strong text-muted transition-colors hover:border-acid hover:text-acid">
                  <PlusIcon className="size-5" />
                  <span className="font-mono text-[8px] tracking-[0.1em] uppercase">
                    {uploading ? "Reading…" : "Upload"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(event) => {
                      void uploadFiles(event.target.files);
                      event.target.value = "";
                    }}
                  />
                </label>
              ) : null}
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                className="field h-10 flex-1 text-xs"
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                placeholder="https://… or /products/photo.jpg"
                aria-label="Image URL"
              />
              <button
                type="button"
                onClick={addImageUrl}
                className="btn-ghost h-10 shrink-0"
              >
                Add URL
              </button>
            </div>
            <p className="mt-2 font-mono text-[8px] leading-4 tracking-[0.08em] text-muted uppercase">
              Files are resized in the browser before upload. The first image
              is the cover on the shop.
            </p>
            {fieldError("images")}
          </section>

          <section className="border border-line bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="micro text-muted">03 / Logistics</p>
                <h2 className="display mt-1 text-2xl">Delivery options</h2>
              </div>
              <button
                type="button"
                onClick={addDelivery}
                className="inline-flex items-center gap-1.5 font-mono text-[8px] tracking-[0.12em] text-acid uppercase"
              >
                <PlusIcon className="size-3" />
                Add
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {delivery.map((option, index) => (
                <div
                  key={option.key}
                  className="border border-line bg-paper-deep p-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[8px] tracking-[0.1em] text-muted uppercase">
                      Option {String(index + 1).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDelivery((current) =>
                          current.filter((item) => item.key !== option.key),
                        )
                      }
                      className="text-muted transition-colors hover:text-danger"
                      aria-label="Remove delivery option"
                    >
                      <TrashIcon className="size-3.5" />
                    </button>
                  </div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-[1.4fr_0.6fr_1fr]">
                    <input
                      className="field h-9 text-xs"
                      value={option.label}
                      onChange={(event) =>
                        setDelivery((current) =>
                          current.map((item) =>
                            item.key === option.key
                              ? { ...item, label: event.target.value }
                              : item,
                          ),
                        )
                      }
                      placeholder="Addis Ababa delivery"
                      aria-label="Delivery label"
                      maxLength={120}
                    />
                    <input
                      className="field h-9 font-mono text-xs"
                      value={option.fee}
                      onChange={(event) =>
                        setDelivery((current) =>
                          current.map((item) =>
                            item.key === option.key
                              ? { ...item, fee: event.target.value }
                              : item,
                          ),
                        )
                      }
                      placeholder="Fee"
                      inputMode="numeric"
                      aria-label="Delivery fee in ETB"
                    />
                    <input
                      className="field h-9 text-xs"
                      value={option.estimate}
                      onChange={(event) =>
                        setDelivery((current) =>
                          current.map((item) =>
                            item.key === option.key
                              ? { ...item, estimate: event.target.value }
                              : item,
                          ),
                        )
                      }
                      placeholder="1–2 working days"
                      aria-label="Delivery estimate"
                      maxLength={120}
                    />
                  </div>
                </div>
              ))}
              {delivery.length === 0 ? (
                <p className="border border-dashed border-line p-4 text-center text-xs text-muted">
                  No delivery options. Checkout falls back to “arrange on
                  Telegram”.
                </p>
              ) : null}
            </div>
          </section>

          <section className="border border-line bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="micro text-muted">04 / Details</p>
                <h2 className="display mt-1 text-2xl">Specs</h2>
              </div>
              <button
                type="button"
                onClick={addSpec}
                className="inline-flex items-center gap-1.5 font-mono text-[8px] tracking-[0.12em] text-acid uppercase"
              >
                <PlusIcon className="size-3" />
                Add
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {specs.map((spec) => (
                <div key={spec.key} className="flex gap-2">
                  <input
                    className="field h-9 flex-1 text-xs"
                    value={spec.label}
                    onChange={(event) =>
                      setSpecs((current) =>
                        current.map((item) =>
                          item.key === spec.key
                            ? { ...item, label: event.target.value }
                            : item,
                        ),
                      )
                    }
                    placeholder="Capacity"
                    aria-label="Spec label"
                    maxLength={80}
                  />
                  <input
                    className="field h-9 flex-1 text-xs"
                    value={spec.value}
                    onChange={(event) =>
                      setSpecs((current) =>
                        current.map((item) =>
                          item.key === spec.key
                            ? { ...item, value: event.target.value }
                            : item,
                        ),
                      )
                    }
                    placeholder="500 kg"
                    aria-label="Spec value"
                    maxLength={160}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setSpecs((current) =>
                        current.filter((item) => item.key !== spec.key),
                      )
                    }
                    className="grid size-9 shrink-0 place-items-center border border-line text-muted transition-colors hover:text-danger"
                    aria-label="Remove spec"
                  >
                    <TrashIcon className="size-3.5" />
                  </button>
                </div>
              ))}
              {specs.length === 0 ? (
                <p className="text-xs text-muted">
                  No specs yet. Add load, steel, dimensions — anything that
                  helps the buyer.
                </p>
              ) : null}
            </div>
          </section>
        </div>

        <div className="space-y-4 xl:sticky xl:top-6">
          <section className="border border-line bg-surface p-5 sm:p-6">
            <p className="micro text-muted">Pricing</p>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="p-price" className="label">
                  Price (ETB) *
                </label>
                <input
                  id="p-price"
                  className="field font-mono"
                  value={form.price}
                  onChange={update("price")}
                  inputMode="numeric"
                  required
                  placeholder="24500"
                />
                {fieldError("price")}
              </div>
              <div>
                <label htmlFor="p-compare" className="label">
                  Compare-at price (ETB)
                </label>
                <input
                  id="p-compare"
                  className="field font-mono"
                  value={form.compareAtPrice}
                  onChange={update("compareAtPrice")}
                  inputMode="numeric"
                  placeholder="Optional"
                />
                {fieldError("compareAtPrice")}
              </div>
              <div>
                <label htmlFor="p-stock" className="label">
                  Stock (units)
                </label>
                <input
                  id="p-stock"
                  className="field font-mono"
                  value={form.stock}
                  onChange={update("stock")}
                  inputMode="numeric"
                  required
                  placeholder="0"
                />
                {fieldError("stock")}
              </div>
            </div>
          </section>

          <section className="border border-line bg-surface p-5 sm:p-6">
            <p className="micro text-muted">Visibility</p>
            <div className="mt-3">
              <Toggle
                checked={form.active}
                onChange={(next) =>
                  setForm((current) => ({ ...current, active: next }))
                }
                label="Live on shop"
                description="Draft products stay hidden from customers."
              />
              <Toggle
                checked={form.featured}
                onChange={(next) =>
                  setForm((current) => ({ ...current, featured: next }))
                }
                label="Featured"
                description="Featured products lead the home page collection."
              />
            </div>
          </section>

          {product ? (
            <section className="border border-line bg-surface p-5 sm:p-6">
              <p className="micro text-muted">Danger zone</p>
              <p className="mt-2 text-[11px] leading-5 text-muted">
                Delete this product from the shop. Orders keep their snapshot.
              </p>
              <button
                type="button"
                onClick={removeProduct}
                disabled={deleting}
                className="mt-4 inline-flex h-9 items-center gap-2 rounded-full border border-danger/40 px-3 font-mono text-[8px] tracking-[0.12em] text-danger uppercase transition-colors hover:bg-danger/10 disabled:opacity-50"
              >
                <TrashIcon className="size-3.5" />
                {deleting ? "Deleting…" : "Delete product"}
              </button>
            </section>
          ) : (
            <section className="border border-line bg-surface p-5">
              <p className="micro text-muted">Tips</p>
              <ul className="mt-3 space-y-2 text-[11px] leading-5 text-muted">
                <li>· Upload a clear cover image first.</li>
                <li>· Add real delivery fees so checkout is accurate.</li>
                <li>· Keep stock at 0 to show “Sold out”.</li>
              </ul>
              <Link
                href="/shop"
                target="_blank"
                className="mt-4 inline-flex items-center gap-1.5 font-mono text-[8px] tracking-[0.12em] text-acid uppercase"
              >
                Preview the shop
                <ArrowUpRight className="size-3" />
              </Link>
            </section>
          )}

          {error ? (
            <div
              role="alert"
              className="border border-danger/40 bg-danger/5 p-4 text-xs leading-5 text-danger"
            >
              {error}
              {extraErrors.length > 0 ? (
                <ul className="mt-2 space-y-1 text-[10px] text-danger/80">
                  {extraErrors.map(([key, message]) => (
                    <li key={key}>· {message}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </div>
      </form>

      <div className="mt-6 flex items-center justify-between gap-4 border-t border-line pt-5">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
        >
          <CloseIcon className="size-3.5" />
          Back to products
        </Link>
        <button
          type="submit"
          form="product-form"
          className="btn-acid"
          disabled={saving || uploading}
        >
          {saving ? "Saving…" : product ? "Save changes" : "Add product"}
        </button>
      </div>
    </div>
  );
}
