import { ActionButton } from "@/components/admin/action-button";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { telHref } from "@/lib/util";
import { deleteMessage, setMessageHandled } from "../../actions";

type Message = { id: string; name: string; email: string; phone: string; message: string; handled: boolean; created_at: Date };

export default async function MessagesPage() {
  await requireAdmin();
  const messages = await db()<Message[]>`SELECT * FROM messages ORDER BY handled, created_at DESC LIMIT 300`;
  return (
    <>
      <h1 className="text-4xl">Messages</h1>
      <div className="mt-6 space-y-5">
        {messages.map((m) => (
          <article key={m.id} className={`border-2 border-ink p-5 ${m.handled ? "bg-mist" : ""}`}>
            <div className="flex flex-wrap justify-between gap-x-6">
              <h2 className="text-xl">{m.name}</h2>
              <p>{m.handled ? "Answered, " : "New, "}{m.created_at.toLocaleString("en-US", { timeZone: "America/Chicago", dateStyle: "medium", timeStyle: "short" })}</p>
            </div>
            <p className="flex flex-wrap gap-x-5">
              <a className="text-link break-all" href={`mailto:${m.email}`}>{m.email}</a>
              {m.phone && <a className="text-link" href={telHref(m.phone)}>{m.phone}</a>}
            </p>
            <p className="mt-3 break-words whitespace-pre-line">{m.message}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <ActionButton action={setMessageHandled.bind(null, m.id, !m.handled)}>{m.handled ? "Move back to new" : "Mark as answered"}</ActionButton>
              <ActionButton action={deleteMessage.bind(null, m.id)} confirm="Delete this message? This can't be undone.">Delete</ActionButton>
            </div>
          </article>
        ))}
        {!messages.length && <p>No messages yet. Notes from the contact page show up here.</p>}
      </div>
    </>
  );
}
