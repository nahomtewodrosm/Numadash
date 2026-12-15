import { z } from "zod";

const phoneSchema = z
  .string()
  .trim()
  .min(7, "Enter a phone number with at least 7 digits.")
  .max(40, "That phone number is too long.")
  .regex(/^[+()\-\s\d]+$/, "Use digits, spaces, +, - or parentheses only.");

const optionalEmail = z
  .union([
    z.literal(""),
    z.email("Enter a valid email address.").max(160),
  ])
  .optional()
  .default("");

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your admin email.").max(160),
  password: z.string().min(1, "Enter your password.").max(200),
});

export const forgotPasswordSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your admin email.").max(160),
});

export const resetPasswordSchema = z.object({
  identifier: z.string().trim().min(1).max(160),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "The code is the 6 digits sent to Telegram."),
  newPassword: z
    .string()
    .min(8, "Use at least 8 characters.")
    .max(200, "That password is too long."),
});

export const changePasswordSchema = z.object({
  identifier: z.string().trim().min(1).max(160),
  currentPassword: z.string().min(1, "Enter your current password.").max(200),
  newPassword: z
    .string()
    .min(8, "Use at least 8 characters.")
    .max(200, "That password is too long."),
});

const deliveryOptionSchema = z.object({
  id: z.string().trim().min(1).max(60),
  label: z.string().trim().min(2, "Name this delivery option.").max(120),
  fee: z.number().min(0).max(1_000_000),
  estimate: z.string().trim().max(120).optional().default(""),
});

const productSpecSchema = z.object({
  label: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(160),
});

export const productInputSchema = z.object({
  name: z.string().trim().min(2, "Give the product a name.").max(140),
  slug: z
    .string()
    .trim()
    .max(80)
    .optional()
    .default(""),
  category: z.string().trim().min(2, "Pick a category.").max(80),
  description: z.string().trim().max(4000).optional().default(""),
  price: z
    .number()
    .min(0, "Price cannot be negative.")
    .max(1_000_000_000),
  compareAtPrice: z
    .number()
    .min(0)
    .max(1_000_000_000)
    .nullable()
    .optional()
    .default(null),
  images: z
    .array(z.string().trim().min(1).max(3_000_000))
    .max(5, "Keep it to 5 images per product.")
    .optional()
    .default([]),
  stock: z.number().int().min(0).max(1_000_000).optional().default(0),
  deliveryOptions: z.array(deliveryOptionSchema).max(8).optional().default([]),
  specs: z.array(productSpecSchema).max(14).optional().default([]),
  featured: z.boolean().optional().default(false),
  active: z.boolean().optional().default(true),
});

export const orderInputSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1).max(80),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1, "Your cart is empty.")
    .max(30),
  customer: z.object({
    name: z.string().trim().min(2, "Enter your full name.").max(120),
    phone: phoneSchema,
    telegram: z
      .string()
      .trim()
      .min(2, "Enter your Telegram username.")
      .max(80)
      .regex(/^[A-Za-z0-9_@./:-]+$/, "Use a valid Telegram username."),
  }),
  deliveryLabel: z.string().trim().max(120).optional().default(""),
  note: z.string().trim().max(1000).optional().default(""),
});

export const contactInputSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name.").max(120),
    email: optionalEmail,
    phone: z.union([z.literal(""), phoneSchema]).optional().default(""),
    telegram: z.string().trim().max(80).optional().default(""),
    message: z
      .string()
      .trim()
      .min(5, "Tell us a little more.")
      .max(3000, "That message is too long."),
  })
  .refine((value) => Boolean(value.email || value.phone || value.telegram), {
    message: "Add an email, phone number or Telegram username so we can reply.",
    path: ["email"],
  });

export const replySchema = z.object({
  reply: z
    .string()
    .trim()
    .min(2, "Write a reply before sending.")
    .max(3000),
});

export const orderStatusSchema = z.object({
  status: z.enum([
    "pending",
    "confirmed",
    "packaged",
    "sent",
    "delivered",
    "cancelled",
  ]),
});

export function toFieldErrors(error: z.ZodError): Record<string, string> {
  const output: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!output[key]) output[key] = issue.message;
  }
  return output;
}

export function normalizeTelegram(value: string): string {
  const cleaned = value
    .trim()
    .replace(/^https?:\/\/(www\.)?t\.me\//i, "")
    .replace(/^@+/, "")
    .replace(/\/+$/, "");
  return cleaned ? `@${cleaned}` : "";
}
