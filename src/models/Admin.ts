import { Schema, model, models, type Model } from "mongoose";

export interface AdminRecord {
  email: string;
  passwordHash: string;
  resetCodeHash: string | null;
  resetCodeExpires: Date | null;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const adminSchema = new Schema<AdminRecord>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    resetCodeHash: { type: String, default: null },
    resetCodeExpires: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

export const AdminModel: Model<AdminRecord> =
  (models.Admin as Model<AdminRecord> | undefined) ??
  model<AdminRecord>("Admin", adminSchema);
