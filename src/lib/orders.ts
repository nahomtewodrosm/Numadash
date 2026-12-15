import { randomBytes } from "node:crypto";
import { connectToDatabase } from "@/lib/mongodb";
import { OrderModel, type OrderRecord } from "@/models/Order";
import { ProductModel } from "@/models/Product";
import { normalizeTelegram } from "@/lib/validation";
import type { Order, OrderStatus } from "@/types/catalog";
import type { z } from "zod";
import type { orderInputSchema } from "@/lib/validation";

export type OrderInput = z.infer<typeof orderInputSchema>;

type LeanOrder = OrderRecord & { _id: unknown };

export function serializeOrder(record: LeanOrder): Order {
  return {
    id: String(record._id),
    orderNumber: record.orderNumber,
    customer: {
      name: record.customer.name,
      phone: record.customer.phone,
      telegram: record.customer.telegram,
    },
    items: (record.items ?? []).map((item) => ({
      productId: item.productId,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image ?? "",
    })),
    subtotal: record.subtotal,
    delivery: {
      label: record.delivery.label,
      fee: record.delivery.fee,
      estimate: record.delivery.estimate ?? "",
    },
    total: record.total,
    status: record.status,
    note: record.note ?? "",
    createdAt: new Date(record.createdAt).toISOString(),
    updatedAt: new Date(record.updatedAt).toISOString(),
    confirmedAt: record.confirmedAt
      ? new Date(record.confirmedAt).toISOString()
      : null,
  };
}

function makeOrderNumber(): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const random = randomBytes(3).toString("hex").toUpperCase();
  return `HI-${stamp}-${random}`;
}

export async function createOrder(
  input: OrderInput,
): Promise<{ order: Order } | { error: string }> {
  await connectToDatabase();

  const ids = input.items.map((item) => item.productId);
  const products = await ProductModel.find({
    _id: { $in: ids },
    active: true,
  })
    .lean()
    .exec();

  if (products.length === 0) {
    return { error: "These products are no longer available." };
  }

  const items: OrderRecord["items"] = [];
  let subtotal = 0;

  for (const requested of input.items) {
    const product = products.find(
      (candidate) => String(candidate._id) === requested.productId,
    );
    if (!product) {
      return {
        error:
          "One of the products in your cart is no longer available. Refresh and try again.",
      };
    }
    if (product.stock < requested.quantity) {
      return {
        error: `Only ${product.stock} × ${product.name} left in stock.`,
      };
    }

    const lineTotal = product.price * requested.quantity;
    subtotal += lineTotal;
    items.push({
      productId: String(product._id),
      name: product.name,
      price: product.price,
      quantity: requested.quantity,
      image: product.images[0] ?? "",
    });
  }

  const deliveryOptions = products.flatMap((product) =>
    (product.deliveryOptions ?? []).map((option) => ({
      label: option.label,
      fee: option.fee,
      estimate: option.estimate ?? "",
    })),
  );
  const selected = deliveryOptions.find(
    (option) => option.label === input.deliveryLabel,
  );
  const delivery = selected ?? {
    label: "Pickup / arrange on Telegram",
    fee: 0,
    estimate: "We will confirm a pickup time on Telegram.",
  };

  const order = await OrderModel.create({
    orderNumber: makeOrderNumber(),
    customer: {
      name: input.customer.name,
      phone: input.customer.phone,
      telegram: normalizeTelegram(input.customer.telegram),
    },
    items,
    subtotal,
    delivery,
    total: subtotal + delivery.fee,
    status: "pending",
    note: input.note ?? "",
    confirmedAt: null,
  });

  return { order: serializeOrder(order.toObject() as LeanOrder) };
}

export async function getOrders(limit = 200): Promise<Order[]> {
  await connectToDatabase();
  const records = (await OrderModel.find()
    .sort({ createdAt: -1 })
    .limit(Math.min(Math.max(limit, 1), 500))
    .lean()
    .exec()) as unknown as LeanOrder[];
  return records.map(serializeOrder);
}

export async function getOrderByNumber(
  orderNumber: string,
): Promise<Order | null> {
  await connectToDatabase();
  const record = (await OrderModel.findOne({ orderNumber })
    .lean()
    .exec()) as unknown as LeanOrder | null;
  return record ? serializeOrder(record) : null;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<{ order?: Order; error?: string }> {
  await connectToDatabase();
  if (!/^[a-f0-9]{24}$/i.test(id)) return { error: "Order not found." };

  const order = await OrderModel.findById(id).exec();
  if (!order) return { error: "Order not found." };

  const previous = order.status;
  const shouldReserveStock =
    status !== "cancelled" &&
    status !== "pending" &&
    previous === "pending";
  const shouldRestoreStock =
    status === "cancelled" &&
    previous !== "pending" &&
    previous !== "cancelled";

  if (shouldReserveStock) {
    for (const item of order.items) {
      const product = await ProductModel.findById(item.productId).lean().exec();
      if (!product) continue;
      if (product.stock < item.quantity) {
        return {
          error: `${product.name} has only ${product.stock} left in stock. Restock it before confirming this order.`,
        };
      }
    }

    for (const item of order.items) {
      await ProductModel.updateOne(
        { _id: item.productId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
      ).exec();
    }
  }

  if (shouldRestoreStock) {
    for (const item of order.items) {
      await ProductModel.updateOne(
        { _id: item.productId },
        { $inc: { stock: item.quantity } },
      ).exec();
    }
  }

  order.status = status;
  if (
    status === "confirmed" ||
    status === "packaged" ||
    status === "sent" ||
    status === "delivered"
  ) {
    order.confirmedAt = order.confirmedAt ?? new Date();
  }
  await order.save();

  return { order: serializeOrder(order.toObject() as LeanOrder) };
}
