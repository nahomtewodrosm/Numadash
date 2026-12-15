import { connectToDatabase } from "@/lib/mongodb";
import {
  ContactMessageModel,
  type ContactMessageRecord,
} from "@/models/ContactMessage";
import { normalizeTelegram } from "@/lib/validation";
import type { ContactMessage } from "@/types/catalog";
import type { z } from "zod";
import type { contactInputSchema } from "@/lib/validation";

export type ContactInput = z.infer<typeof contactInputSchema>;

type LeanMessage = ContactMessageRecord & { _id: unknown };

export function serializeMessage(record: LeanMessage): ContactMessage {
  return {
    id: String(record._id),
    name: record.name,
    email: record.email ?? "",
    phone: record.phone ?? "",
    telegram: record.telegram ?? "",
    message: record.message,
    status: record.status,
    reply: record.reply ?? "",
    repliedAt: record.repliedAt
      ? new Date(record.repliedAt).toISOString()
      : null,
    createdAt: new Date(record.createdAt).toISOString(),
  };
}

export async function createContactMessage(
  input: ContactInput,
): Promise<ContactMessage> {
  await connectToDatabase();

  const created = await ContactMessageModel.create({
    name: input.name,
    email: input.email ?? "",
    phone: input.phone ?? "",
    telegram: normalizeTelegram(input.telegram ?? ""),
    message: input.message,
    status: "new",
    reply: "",
    repliedAt: null,
  });

  return serializeMessage(created.toObject() as LeanMessage);
}

export async function getContactMessages(limit = 200): Promise<ContactMessage[]> {
  await connectToDatabase();
  const records = (await ContactMessageModel.find()
    .sort({ createdAt: -1 })
    .limit(Math.min(Math.max(limit, 1), 500))
    .lean()
    .exec()) as unknown as LeanMessage[];
  return records.map(serializeMessage);
}

export async function replyToContactMessage(
  id: string,
  reply: string,
): Promise<ContactMessage | null> {
  await connectToDatabase();
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;

  const updated = await ContactMessageModel.findByIdAndUpdate(
    id,
    {
      $set: {
        reply,
        status: "replied",
        repliedAt: new Date(),
      },
    },
    { new: true },
  )
    .lean()
    .exec();

  return updated ? serializeMessage(updated as unknown as LeanMessage) : null;
}
