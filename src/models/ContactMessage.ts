import { Schema, model, models, type Model } from "mongoose";

export interface ContactMessageRecord {
  name: string;
  email: string;
  phone: string;
  telegram: string;
  message: string;
  status: "new" | "replied";
  reply: string;
  repliedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const contactMessageSchema = new Schema<ContactMessageRecord>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, default: "", trim: true, maxlength: 160 },
    phone: { type: String, default: "", trim: true, maxlength: 40 },
    telegram: { type: String, default: "", trim: true, maxlength: 80 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    status: {
      type: String,
      enum: ["new", "replied"],
      default: "new",
      index: true,
    },
    reply: { type: String, default: "", maxlength: 3000 },
    repliedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

contactMessageSchema.index({ createdAt: -1 });

export const ContactMessageModel: Model<ContactMessageRecord> =
  (models.ContactMessage as Model<ContactMessageRecord> | undefined) ??
  model<ContactMessageRecord>("ContactMessage", contactMessageSchema);
