import { Schema, model, models, type Model } from "mongoose";

export type OrderStatusRecord =
  | "pending"
  | "confirmed"
  | "packaged"
  | "sent"
  | "delivered"
  | "cancelled";

export interface OrderItemRecord {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface OrderDeliveryRecord {
  label: string;
  fee: number;
  estimate: string;
}

export interface OrderCustomerRecord {
  name: string;
  phone: string;
  telegram: string;
}

export interface OrderRecord {
  orderNumber: string;
  customer: OrderCustomerRecord;
  items: OrderItemRecord[];
  subtotal: number;
  delivery: OrderDeliveryRecord;
  total: number;
  status: OrderStatusRecord;
  note: string;
  confirmedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<OrderItemRecord>(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String, default: "" },
  },
  { _id: false },
);

const orderDeliverySchema = new Schema<OrderDeliveryRecord>(
  {
    label: { type: String, default: "Pickup / arrange on Telegram" },
    fee: { type: Number, default: 0, min: 0 },
    estimate: { type: String, default: "" },
  },
  { _id: false },
);

const orderCustomerSchema = new Schema<OrderCustomerRecord>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 40 },
    telegram: { type: String, required: true, trim: true, maxlength: 80 },
  },
  { _id: false },
);

const orderSchema = new Schema<OrderRecord>(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    customer: { type: orderCustomerSchema, required: true },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    delivery: { type: orderDeliverySchema, required: true },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending", "confirmed", "packaged", "sent", "delivered", "cancelled"],
      default: "pending",
      index: true,
    },
    note: { type: String, default: "", maxlength: 1200 },
    confirmedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

export const OrderModel: Model<OrderRecord> =
  (models.Order as Model<OrderRecord> | undefined) ??
  model<OrderRecord>("Order", orderSchema);
