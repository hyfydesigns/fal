"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminConfigured, endSession, requireAdmin, startSession } from "@/lib/auth";
import { cleanContent, findBadLinks } from "@/lib/content/clean";
import { getContent } from "@/lib/content/get";
import { isContentKey, pageSchema } from "@/lib/content/schema";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { hashPassword, MIN_PASSWORD, verifyPassword } from "@/lib/password";
import { allow, visitorKey } from "@/lib/rate-limit";
import { formatDate, formatTime } from "@/lib/tours/slots";
import type { TourStatus } from "@/lib/tours/store";
import { formText, isEmail } from "@/lib/util";

export type Result = { ok?: string; error?: string };

const isId = (id: unknown): id is string => typeof id === "string" && /^[0-9a-f-]{36}$/.test(id);

export async function signIn(_: Result, form: FormData): Promise<Result> {
  if (!adminConfigured()) return { error: "The admin isn't set up yet. Add DATABASE_URL and SESSION_SECRET." };
  const email = formText(form, "email", 200).toLowerCase();
  const password = String(form.get("password") ?? "").slice(0, 200);
  const visitor = await visitorKey();
  const allowed = (await allow(`login:${visitor}`, 30, 15)) && (await allow(`login:${visitor}:${email}`, 8, 15));
  if (!allowed) return { error: "Too many tries. Wait 15 minutes and try again." };
  const [user] = await db()<{ id: string; password_hash: string; session_version: number }[]>`
    SELECT id, password_hash, session_version FROM admin_users WHERE email = ${email}`;
  if (!(await verifyPassword(password, user?.password_hash))) return { error: "That email and password don't match." };
  await startSession(user.id, user.session_version);
  redirect("/admin");
}

export async function signOut() {
  await endSession();
  redirect("/admin/login");
}

/** `version` is the copy the editor started from, so two people can't overwrite each other unknowingly. */
export async function saveContent(key: string, data: unknown, version: string | null): Promise<Result & { version?: string }> {
  const admin = await requireAdmin();
  if (!isContentKey(key)) return { error: "Unknown page." };
  const page = pageSchema(key);
  const bad = findBadLinks(page, data);
  if (bad.length) return { error: `This link won't work: "${bad[0]}". Start it with / for a page here, or https:// for another site.` };

  const sql = db();
  const clean = sql.json(cleanContent(page, data) as never);
  const [row] = version
    ? await sql<{ version: string }[]>`
        UPDATE content SET data = ${clean}, updated_at = clock_timestamp(), updated_by = ${admin.email}
        WHERE key = ${key} AND updated_at::text = ${version} RETURNING updated_at::text AS version`
    : await sql<{ version: string }[]>`
        INSERT INTO content (key, data, updated_by) VALUES (${key}, ${clean}, ${admin.email})
        ON CONFLICT (key) DO NOTHING RETURNING updated_at::text AS version`;
  if (!row) return { error: "Someone else saved this page while you were editing. Copy your changes, reload, and add them again." };

  // Photos that no page has used for a week are removed.
  await sql`DELETE FROM media WHERE created_at < now() - interval '7 days'
    AND NOT EXISTS (SELECT 1 FROM content WHERE data::text LIKE '%' || media.id::text || '%')`;
  revalidatePath("/", "layout");
  return { ok: "Saved. The site is updated.", version: row.version };
}

export async function setTourStatus(id: string, status: TourStatus): Promise<Result> {
  await requireAdmin();
  if (!isId(id) || !["confirmed", "completed", "cancelled"].includes(status)) return { error: "That change isn't possible." };
  const [tour] = await db()<{ email: string; date: string; time: string }[]>`
    UPDATE tours SET status = ${status}
    WHERE id = ${id} AND status IN ('requested', 'confirmed') AND status <> ${status}
    RETURNING email, tour_date::text AS date, tour_time AS time`;
  revalidatePath("/admin", "layout");
  if (!tour) return { error: "This tour was already changed. Reload to see the latest." };
  if (status === "completed") return { ok: "Marked as completed." };

  const site = await getContent("site");
  const when = `${formatDate(tour.date)} at ${formatTime(tour.time)}`;
  const sent = await sendEmail({
    to: tour.email,
    replyTo: site.notifyEmail || site.email,
    subject: status === "confirmed" ? `Your tour is confirmed: ${when}` : `Your tour on ${when} is cancelled`,
    text:
      status === "confirmed"
        ? `Hello,\n\nYour tour of ${site.name} is confirmed for ${when}.\n\n${site.street}, ${site.cityStateZip}\n${site.phone}\n\nIf your plans change, please give us a call.`
        : `Hello,\n\nYour tour of ${site.name} on ${when} has been cancelled. Call us at ${site.phone} to find another time.`,
  });
  const label = status === "confirmed" ? "Confirmed" : "Cancelled";
  return { ok: sent ? `${label}. The family was emailed.` : `${label}. No email was sent, so please call the family.` };
}

export async function saveTourNotes(id: string, notes: string): Promise<Result> {
  await requireAdmin();
  if (!isId(id)) return { error: "Unknown tour." };
  await db()`UPDATE tours SET staff_notes = ${String(notes).slice(0, 2000)} WHERE id = ${id}`;
  revalidatePath("/admin/tours");
  return { ok: "Note saved." };
}

export async function deleteTour(id: string): Promise<Result> {
  await requireAdmin();
  if (isId(id)) await db()`DELETE FROM tours WHERE id = ${id}`;
  revalidatePath("/admin", "layout");
  return { ok: "Deleted." };
}

export async function setMessageHandled(id: string, handled: boolean): Promise<Result> {
  await requireAdmin();
  if (isId(id)) await db()`UPDATE messages SET handled = ${handled === true} WHERE id = ${id}`;
  revalidatePath("/admin", "layout");
  return { ok: handled ? "Marked as answered." : "Moved back to new." };
}

export async function deleteMessage(id: string): Promise<Result> {
  await requireAdmin();
  if (isId(id)) await db()`DELETE FROM messages WHERE id = ${id}`;
  revalidatePath("/admin", "layout");
  return { ok: "Deleted." };
}

export async function addAdmin(_: Result, form: FormData): Promise<Result> {
  await requireAdmin();
  const name = formText(form, "name", 120);
  const email = formText(form, "email", 200).toLowerCase();
  const password = String(form.get("password") ?? "").slice(0, 200);
  if (!name || !isEmail(email)) return { error: "Enter a name and an email address." };
  if (password.length < MIN_PASSWORD) return { error: `Use a password of at least ${MIN_PASSWORD} characters.` };
  const added = await db()`
    INSERT INTO admin_users (name, email, password_hash) VALUES (${name}, ${email}, ${await hashPassword(password)})
    ON CONFLICT (email) DO NOTHING RETURNING id`;
  if (!added.length) return { error: "Someone with that email already has access." };
  revalidatePath("/admin/team");
  return { ok: `${name} can now sign in.` };
}

export async function removeAdmin(id: string): Promise<Result> {
  const me = await requireAdmin();
  if (!isId(id) || id === me.id) return { error: "You can't remove yourself." };
  await db()`DELETE FROM admin_users WHERE id = ${id}`;
  revalidatePath("/admin/team");
  return { ok: "Access removed." };
}

export async function changePassword(_: Result, form: FormData): Promise<Result> {
  const me = await requireAdmin();
  const current = String(form.get("current") ?? "").slice(0, 200);
  const next = String(form.get("password") ?? "").slice(0, 200);
  if (!(await allow(`password:${me.id}`, 8, 15))) return { error: "Too many tries. Wait 15 minutes and try again." };
  if (next.length < MIN_PASSWORD) return { error: `Use a password of at least ${MIN_PASSWORD} characters.` };
  const [user] = await db()<{ password_hash: string }[]>`SELECT password_hash FROM admin_users WHERE id = ${me.id}`;
  if (!(await verifyPassword(current, user?.password_hash))) return { error: "Your current password isn't right." };
  const [row] = await db()<{ session_version: number }[]>`
    UPDATE admin_users SET password_hash = ${await hashPassword(next)}, session_version = session_version + 1
    WHERE id = ${me.id} RETURNING session_version`;
  await startSession(me.id, row.session_version); // every other device is signed out
  return { ok: "Password changed. Other devices were signed out." };
}
