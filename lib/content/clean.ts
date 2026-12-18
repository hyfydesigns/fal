import type { Field, PageSchema } from "./schema.ts";

const LIMITS = { text: 300, textarea: 6000, link: 500 };

export const isSafeLink = (v: string) => /^(\/(?![/\\])|#|https?:\/\/|mailto:|tel:)/i.test(v);
export const isImageSrc = (v: string) => v === "/logo.png" || /^\/media\/[0-9a-f-]{36}$/.test(v);

const str = (v: unknown, max: number) =>
  (typeof v === "string" ? v : "").replace(/\r\n/g, "\n").trim().slice(0, max);
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

function cleanField(field: Field, value: unknown): unknown {
  switch (field.type) {
    case "text":
    case "textarea":
      return str(value, LIMITS[field.type]);
    case "link": {
      const v = str(value, LIMITS.link);
      return isSafeLink(v) ? v : "";
    }
    case "date": {
      const v = str(value, 10);
      return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "";
    }
    case "time": {
      const v = str(value, 5);
      return /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : "";
    }
    case "number": {
      const n = Math.round(Number(value));
      return Number.isFinite(n) ? Math.min(field.max, Math.max(field.min, n)) : field.min;
    }
    case "toggle":
      return value === true;
    case "weekdays":
      return Array.isArray(value) ? [0, 1, 2, 3, 4, 5, 6].filter((d) => value.includes(d)) : [];
    case "image": {
      const v = isObject(value) ? value : {};
      const src = str(v.src, 100);
      return { src: isImageSrc(src) ? src : "", alt: str(v.alt, 300) };
    }
    case "list":
      return (Array.isArray(value) ? value : []).slice(0, field.max).map((item) => cleanFields(field.fields, item));
  }
}

function cleanFields(fields: Field[], value: unknown): Record<string, unknown> {
  const source = isObject(value) ? value : {};
  return Object.fromEntries(fields.map((f) => [f.name, cleanField(f, source[f.name])]));
}

/** Keeps only what the schema describes, in the shape the pages expect. */
export const cleanContent = (page: PageSchema, value: unknown) =>
  cleanFields(page.sections.flatMap((s) => s.fields), value);

/** A blank value for a new list item. */
export const emptyItem = (fields: Field[]) => cleanFields(fields, {});

/** Links that cleaning would silently drop, so the admin can be told instead. */
export function findBadLinks(page: PageSchema, value: unknown): string[] {
  const bad: string[] = [];
  const walk = (fields: Field[], source: unknown) => {
    if (!isObject(source)) return;
    for (const f of fields) {
      const v = source[f.name];
      if (f.type === "link" && typeof v === "string" && v.trim() && !isSafeLink(v.trim())) bad.push(v.trim());
      if (f.type === "list" && Array.isArray(v)) v.forEach((item) => walk(f.fields, item));
    }
  };
  walk(page.sections.flatMap((s) => s.fields), value);
  return bad;
}
