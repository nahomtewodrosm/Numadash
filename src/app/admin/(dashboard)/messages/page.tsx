import type { Metadata } from "next";
import Link from "next/link";
import { MessagesManager } from "@/components/admin/MessagesManager";
import { getContactMessages } from "@/lib/contact";
import type { ContactMessage } from "@/types/catalog";

export const metadata: Metadata = {
  title: "Messages",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  let messages: ContactMessage[] = [];
  let error = "";

  try {
    messages = await getContactMessages();
  } catch (cause) {
    console.error("Could not load messages", cause);
    error =
      "Could not load messages from MongoDB. Check the database connection.";
  }

  if (error) {
    return (
      <div className="max-w-xl">
        <p className="micro text-danger">Inbox / offline</p>
        <h1 className="display mt-4 text-5xl">No inbox data.</h1>
        <p className="mt-4 text-sm leading-6 text-muted">{error}</p>
        <Link href="/admin" className="btn-ghost mt-6">
          Back to overview
        </Link>
      </div>
    );
  }

  return <MessagesManager initialMessages={messages} />;
}
