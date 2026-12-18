import { notFound } from "next/navigation";
import { Editor } from "@/components/admin/editor";
import { requireAdmin } from "@/lib/auth";
import { getContent } from "@/lib/content/get";
import { isContentKey, pageSchema } from "@/lib/content/schema";
import { db } from "@/lib/db";

export default async function ContentPage({ params }: { params: Promise<{ key: string }> }) {
  await requireAdmin();
  const { key } = await params;
  if (!isContentKey(key)) notFound();
  const [row] = await db()<{ version: string }[]>`SELECT updated_at::text AS version FROM content WHERE key = ${key}`;
  return <Editor key={key} contentKey={key} page={pageSchema(key)} initial={await getContent(key)} version={row?.version ?? null} />;
}
