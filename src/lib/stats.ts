import { connectToDatabase } from "@/lib/mongodb";
import { OrderModel, type OrderRecord } from "@/models/Order";
import { ProductModel } from "@/models/Product";
import { ContactMessageModel } from "@/models/ContactMessage";
import { serializeOrder } from "@/lib/orders";
import type { AdminStats, RevenuePoint } from "@/types/catalog";

type LeanOrder = OrderRecord & { _id: unknown };

const EAT_OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function startOfEatDay(now: Date): Date {
  const local = new Date(now.getTime() + EAT_OFFSET_MS);
  const midnight = Date.UTC(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    local.getUTCDate(),
  );
  return new Date(midnight - EAT_OFFSET_MS);
}

function startOfEatWeek(now: Date): Date {
  const dayStart = startOfEatDay(now);
  const local = new Date(now.getTime() + EAT_OFFSET_MS);
  const daysSinceMonday = (local.getUTCDay() + 6) % 7;
  return new Date(dayStart.getTime() - daysSinceMonday * DAY_MS);
}

function startOfEatMonth(now: Date): Date {
  const local = new Date(now.getTime() + EAT_OFFSET_MS);
  const monthStart = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1);
  return new Date(monthStart - EAT_OFFSET_MS);
}

function dayKey(value: Date): string {
  const local = new Date(value.getTime() + EAT_OFFSET_MS);
  return `${local.getUTCFullYear()}-${String(local.getUTCMonth() + 1).padStart(
    2,
    "0",
  )}-${String(local.getUTCDate()).padStart(2, "0")}`;
}

function soldAt(order: LeanOrder): Date {
  return order.confirmedAt ? new Date(order.confirmedAt) : new Date(order.createdAt);
}

export async function getAdminStats(): Promise<AdminStats> {
  await connectToDatabase();

  const now = new Date();
  const todayStart = startOfEatDay(now);
  const weekStart = startOfEatWeek(now);
  const monthStart = startOfEatMonth(now);

  const [orders, productTotal, productActive, lowStock, messageTotal, unread] =
    await Promise.all([
      OrderModel.find().sort({ createdAt: -1 }).lean().exec() as Promise<
        LeanOrder[]
      >,
      ProductModel.countDocuments().exec(),
      ProductModel.countDocuments({ active: true }).exec(),
      ProductModel.countDocuments({ active: true, stock: { $lte: 5 } }).exec(),
      ContactMessageModel.countDocuments().exec(),
      ContactMessageModel.countDocuments({ status: "new" }).exec(),
    ]);

  const soldOrders = orders.filter(
    (order) =>
      order.status === "confirmed" ||
      order.status === "packaged" ||
      order.status === "sent" ||
      order.status === "delivered",
  );

  let totalRevenue = 0;
  let revenueToday = 0;
  let revenueWeek = 0;
  let revenueMonth = 0;
  let itemsToday = 0;
  let itemsWeek = 0;
  let itemsMonth = 0;
  let itemsTotal = 0;

  const topMap = new Map<
    string,
    { productId: string; name: string; quantity: number; revenue: number }
  >();
  const customerPhones = new Set<string>();

  for (const order of orders) {
    customerPhones.add(order.customer.phone.replace(/\D/g, ""));
  }

  for (const order of soldOrders) {
    const when = soldAt(order);
    const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

    totalRevenue += order.subtotal;
    itemsTotal += itemCount;

    if (when >= todayStart) {
      revenueToday += order.subtotal;
      itemsToday += itemCount;
    }
    if (when >= weekStart) {
      revenueWeek += order.subtotal;
      itemsWeek += itemCount;
    }
    if (when >= monthStart) {
      revenueMonth += order.subtotal;
      itemsMonth += itemCount;
    }

    for (const item of order.items) {
      const existing = topMap.get(item.productId) ?? {
        productId: item.productId,
        name: item.name,
        quantity: 0,
        revenue: 0,
      };
      existing.quantity += item.quantity;
      existing.revenue += item.price * item.quantity;
      topMap.set(item.productId, existing);
    }
  }

  const lastSevenDays: RevenuePoint[] = [];
  const todayStartMs = startOfEatDay(now).getTime();

  for (let index = 6; index >= 0; index -= 1) {
    const dayStart = new Date(todayStartMs - index * DAY_MS);
    const key = dayKey(dayStart);
    const end = new Date(dayStart.getTime() + DAY_MS);
    const dayOrders = soldOrders.filter((order) => {
      const when = soldAt(order);
      return when >= dayStart && when < end;
    });
    const revenue = dayOrders.reduce((sum, order) => sum + order.subtotal, 0);
    const items = dayOrders.reduce(
      (sum, order) =>
        sum + order.items.reduce((lineSum, item) => lineSum + item.quantity, 0),
      0,
    );
    lastSevenDays.push({
      label: new Intl.DateTimeFormat("en-GB", {
        weekday: "short",
        day: "2-digit",
        timeZone: "Africa/Addis_Ababa",
      })
        .format(dayStart)
        .toUpperCase(),
      date: key,
      revenue,
      items,
    });
  }

  const countBy = (status: OrderRecord["status"]) =>
    orders.filter((order) => order.status === status).length;

  const topProducts = Array.from(topMap.values())
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  return {
    totalRevenue,
    revenue: {
      today: revenueToday,
      week: revenueWeek,
      month: revenueMonth,
    },
    itemsSold: {
      today: itemsToday,
      week: itemsWeek,
      month: itemsMonth,
      total: itemsTotal,
    },
    orders: {
      total: orders.length,
      pending: countBy("pending"),
      confirmed: countBy("confirmed"),
      packaged: countBy("packaged"),
      sent: countBy("sent"),
      delivered: countBy("delivered"),
      cancelled: countBy("cancelled"),
    },
    messages: {
      total: messageTotal,
      unread,
    },
    products: {
      total: productTotal,
      active: productActive,
      lowStock,
    },
    averageOrderValue: soldOrders.length
      ? Math.round(totalRevenue / soldOrders.length)
      : 0,
    uniqueCustomers: customerPhones.size,
    lastSevenDays,
    topProducts,
    recentOrders: orders.slice(0, 6).map((order) => serializeOrder(order)),
  };
}
