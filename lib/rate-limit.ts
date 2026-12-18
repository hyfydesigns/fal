import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { db } from "@/lib/db";

export async function visitorKey() {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  return createHash("sha256").update(`${process.env.SESSION_SECRET ?? ""}${ip}`).digest("hex").slice(0, 32);
}

/** Counts one attempt and says whether it is within the limit. */
export async function allow(key: string, limit: number, minutes: number) {
  const sql = db();
  const [row] = await sql<{ count: number }[]>`
    INSERT INTO rate_limits (key, count, resets_at) VALUES (${key}, 1, now() + ${minutes} * interval '1 minute')
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN rate_limits.resets_at < now() THEN 1 ELSE rate_limits.count + 1 END,
      resets_at = CASE WHEN rate_limits.resets_at < now() THEN EXCLUDED.resets_at ELSE rate_limits.resets_at END
    RETURNING count`;
  if (Math.random() < 0.02) await sql`DELETE FROM rate_limits WHERE resets_at < now()`;
  return row.count <= limit;
}
