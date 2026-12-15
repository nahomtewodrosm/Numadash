export interface DeliveryOption {
  id: string;
  label: string;
  fee: number;
  estimate: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  images: string[];
  stock: number;
  deliveryOptions: DeliveryOption[];
  specs: ProductSpec[];
  featured: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  stock: number;
  deliveryOptions: DeliveryOption[];
}

export interface CustomerDetails {
  name: string;
  phone: string;
  telegram: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "packaged"
  | "sent"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface OrderDelivery {
  label: string;
  fee: number;
  estimate: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customer: CustomerDetails;
  items: OrderItem[];
  subtotal: number;
  delivery: OrderDelivery;
  total: number;
  status: OrderStatus;
  note: string;
  createdAt: string;
  updatedAt: string;
  confirmedAt: string | null;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  telegram: string;
  message: string;
  status: "new" | "replied";
  reply: string;
  repliedAt: string | null;
  createdAt: string;
}

export interface StatsBucket {
  revenue: number;
  items: number;
  orders: number;
}

export interface RevenuePoint {
  label: string;
  date: string;
  revenue: number;
  items: number;
}

export interface AdminStats {
  totalRevenue: number;
  revenue: {
    today: number;
    week: number;
    month: number;
  };
  itemsSold: {
    today: number;
    week: number;
    month: number;
    total: number;
  };
  orders: {
    total: number;
    pending: number;
    confirmed: number;
    packaged: number;
    sent: number;
    delivered: number;
    cancelled: number;
  };
  messages: {
    total: number;
    unread: number;
  };
  products: {
    total: number;
    active: number;
    lowStock: number;
  };
  averageOrderValue: number;
  uniqueCustomers: number;
  lastSevenDays: RevenuePoint[];
  topProducts: Array<{
    productId: string;
    name: string;
    quantity: number;
    revenue: number;
  }>;
  recentOrders: Order[];
}
