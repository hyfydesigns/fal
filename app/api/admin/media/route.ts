import sharp from "sharp";
import { currentAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const MAX_BYTES = 4 * 1024 * 1024; // Vercel refuses request bodies over 4.5 MB

export async function POST(request: Request) {
  if (!(await currentAdmin())) return Response.json({ error: "Please sign in again." }, { status: 401 });
  if (request.headers.get("sec-fetch-site") === "cross-site") return Response.json({ error: "Not allowed." }, { status: 403 });
  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Choose a photo first." }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "That photo is too large. Use one under 4 MB." }, { status: 413 });

  let image;
  try {
    // Re-encoding also drops location and camera details stored in the photo.
    image = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 })
      .rotate()
      .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    return Response.json({ error: "That file couldn't be read as a photo. Use a JPG or PNG." }, { status: 400 });
  }
  const [row] = await db()<{ id: string }[]>`
    INSERT INTO media (filename, width, height, bytes)
    VALUES (${file.name.slice(0, 200)}, ${image.info.width}, ${image.info.height}, ${image.data}) RETURNING id`;
  return Response.json({ src: `/media/${row.id}` });
}
