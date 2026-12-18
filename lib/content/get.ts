import "server-only";
import { cache } from "react";
import { db, hasDatabase } from "@/lib/db";
import { cleanContent } from "./clean";
import { defaults, type Content } from "./defaults";
import { pageSchema, type ContentKey } from "./schema";

const loadAll = cache(async () => {
  const rows = await db()<{ key: string; data: Record<string, unknown> }[]>`SELECT key, data FROM content`;
  return new Map(rows.map((r) => [r.key, r.data]));
});

/**
 * Content for one page: what was saved in the admin, or the built-in text.
 * A database error is thrown on purpose. The host then keeps serving the last good page
 * instead of replacing the owner's edits with built-in text.
 */
export async function getContent<K extends ContentKey>(key: K): Promise<Content[K]> {
  const saved = hasDatabase() ? (await loadAll()).get(key) : undefined;
  if (!saved) return defaults[key];
  return cleanContent(pageSchema(key), { ...defaults[key], ...saved }) as unknown as Content[K];
}
