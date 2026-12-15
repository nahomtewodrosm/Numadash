import { Schema, model, models, type Model } from "mongoose";

export interface DeliveryOptionRecord {
  id: string;
  label: string;
  fee: number;
  estimate: string;
}

export interface ProductSpecRecord {
  label: string;
  value: string;
}

export interface ProductRecord {
  name: string;
  slug: string;
  category: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  images: string[];
  stock: number;
  deliveryOptions: DeliveryOptionRecord[];
  specs: ProductSpecRecord[];
  featured: boolean;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const deliveryOptionSchema = new Schema<DeliveryOptionRecord>(
  {
    id: { type: String, required: true },
    label: { type: String, required: true, trim: true, maxlength: 120 },
    fee: { type: Number, default: 0, min: 0 },
    estimate: { type: String, trim: true, maxlength: 120, default: "" },
  },
  { _id: false },
);

const productSpecSchema = new Schema<ProductSpecRecord>(
  {
    label: { type: String, required: true, trim: true, maxlength: 80 },
    value: { type: String, required: true, trim: true, maxlength: 160 },
  },
  { _id: false },
);

const productSchema = new Schema<ProductRecord>(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, default: "", trim: true, maxlength: 4000 },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, default: null, min: 0 },
    images: { type: [String], default: [] },
    stock: { type: Number, default: 0, min: 0 },
    deliveryOptions: { type: [deliveryOptionSchema], default: [] },
    specs: { type: [productSpecSchema], default: [] },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);

productSchema.index({ active: 1, createdAt: -1 });
productSchema.index({ category: 1 });

export const ProductModel: Model<ProductRecord> =
  (models.Product as Model<ProductRecord> | undefined) ??
  model<ProductRecord>("Product", productSchema);
