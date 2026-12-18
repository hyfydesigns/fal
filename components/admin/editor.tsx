"use client";

import Link from "next/link";
import { useEffect, useId, useState, useTransition } from "react";
import { saveContent, type Result } from "@/app/admin/actions";
import { emptyItem } from "@/lib/content/clean";
import { WEEKDAYS, type Field, type PageSchema } from "@/lib/content/schema";
import { ImageField } from "./image-field";

type Data = Record<string, unknown>;
type Item = Data & { _id: string }; // _id only tells list items apart here; saving drops it

let counter = 0;
function withIds(fields: Field[], data: Data): Data {
  const out = { ...data };
  for (const f of fields) {
    if (f.type === "list") out[f.name] = (data[f.name] as Data[]).map((item) => ({ ...withIds(f.fields, item), _id: `i${counter++}` }));
  }
  return out;
}

type Props = { contentKey: string; page: PageSchema; initial: Data; version: string | null };

export function Editor({ contentKey, page, initial, version: firstVersion }: Props) {
  const [data, setData] = useState(() => withIds(page.sections.flatMap((s) => s.fields), initial));
  const [version, setVersion] = useState(firstVersion);
  const [dirty, setDirty] = useState(false);
  const [result, setResult] = useState<Result>({});
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    const onLink = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a[href]");
      if (link && !link.getAttribute("target") && !window.confirm("You have unsaved changes. Leave without saving?")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", onLink, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", onLink, true);
    };
  }, [dirty]);

  const change = (name: string, value: unknown) => {
    setData((d) => ({ ...d, [name]: value }));
    setDirty(true);
    setResult({});
  };

  const save = () =>
    start(async () => {
      try {
        const r = await saveContent(contentKey, data, version);
        setResult(r);
        if (r.version) {
          setVersion(r.version);
          setDirty(false);
        }
      } catch {
        setResult({ error: "Not saved. Check your connection and try again." });
      }
    });

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }}>
      <h1 className="text-4xl">{page.title}</h1>
      <p className="mt-2">{page.description} <Link href={page.path} target="_blank" className="text-link">View page</Link></p>
      <fieldset disabled={pending} className="min-w-0">
        {page.sections.map((s) => (
          <section key={s.title} className="mt-10 border-t-[5px] border-ink pt-4">
            <h2 className="text-2xl">{s.title}</h2>
            <Fields fields={s.fields} data={data} onChange={change} />
          </section>
        ))}
      </fieldset>
      <div className="sticky bottom-0 z-10 mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t-[5px] border-ink bg-white py-4">
        <button className="btn" disabled={pending || !dirty}>{pending ? "Saving…" : "Save changes"}</button>
        <p role="status" className={`min-w-0 flex-1 font-bold ${result.error ? "text-[#b3121a]" : ""}`}>
          {result.error ?? result.ok ?? (dirty ? "You have unsaved changes." : "")}
        </p>
      </div>
    </form>
  );
}

function Fields({ fields, data, onChange }: { fields: Field[]; data: Data; onChange: (name: string, value: unknown) => void }) {
  return (
    <div className="mt-4 space-y-5">
      {fields.map((f) => <FieldInput key={f.name} field={f} value={data[f.name]} onChange={(v) => onChange(f.name, v)} />)}
    </div>
  );
}

function FieldInput({ field, value, onChange }: { field: Field; value: unknown; onChange: (value: unknown) => void }) {
  const id = useId();
  const help = field.help && <p id={`${id}-help`} className="mt-1 text-soft">{field.help}</p>;
  const shared = { id, className: "field", "aria-describedby": field.help && `${id}-help` };

  switch (field.type) {
    case "toggle":
      return (
        <div>
          <label className="flex items-center gap-3 font-bold">
            <input type="checkbox" className="size-5 accent-ink" checked={value === true} onChange={(e) => onChange(e.target.checked)} />
            {field.label}
          </label>
          {help}
        </div>
      );
    case "weekdays": {
      const days = value as number[];
      return (
        <fieldset>
          <legend className="label">{field.label}</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {WEEKDAYS.map((name, d) => (
              <label key={d} className="flex items-center gap-2">
                <input type="checkbox" className="size-5 accent-ink" checked={days.includes(d)}
                  onChange={(e) => onChange(e.target.checked ? [...days, d] : days.filter((x) => x !== d))} />
                {name}
              </label>
            ))}
          </div>
          {help}
        </fieldset>
      );
    }
    case "image":
      return <ImageField label={field.label} help={field.help} value={value as { src: string; alt: string }} onChange={onChange} />;
    case "list":
      return <ListField field={field} items={value as Item[]} onChange={onChange} />;
    case "textarea":
      return (
        <div>
          <label htmlFor={id} className="label">{field.label}</label>
          <textarea {...shared} rows={Math.min(12, Math.max(3, Math.ceil(String(value).length / 80) + 1))} value={String(value)} onChange={(e) => onChange(e.target.value)} />
          {help}
        </div>
      );
    case "number":
      return (
        <div>
          <label htmlFor={id} className="label">{field.label}</label>
          <input {...shared} type="number" min={field.min} max={field.max} required value={String(value)} onChange={(e) => onChange(e.target.value)} />
          {help}
        </div>
      );
    default:
      return (
        <div>
          <label htmlFor={id} className="label">{field.label}</label>
          <input {...shared} type={field.type === "date" || field.type === "time" ? field.type : "text"} maxLength={500}
            value={String(value)} onChange={(e) => onChange(e.target.value)} />
          {help}
        </div>
      );
  }
}

type ListProps = { field: Extract<Field, { type: "list" }>; items: Item[]; onChange: (items: Item[]) => void };

function ListField({ field, items, onChange }: ListProps) {
  const [opened, setOpened] = useState<Set<string>>(new Set());
  const simple = field.fields.length <= 2 && field.fields.every((f) => !["list", "image", "textarea"].includes(f.type));
  const small = "border-2 border-ink px-3 py-1 font-bold hover:bg-mist disabled:opacity-35";

  const update = (id: string, name: string, value: unknown) => onChange(items.map((x) => (x._id === id ? { ...x, [name]: value } : x)));
  const move = (i: number, by: number) => {
    const next = [...items];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };
  const add = () => {
    const _id = `i${counter++}`;
    setOpened((o) => new Set(o).add(_id));
    onChange([...items, { ...emptyItem(field.fields), _id }]);
  };
  const summary = (item: Item, i: number) => {
    const first = field.fields.map((f) => item[f.name]).find((v) => typeof v === "string" && v) as string | undefined;
    return first ? (first.length > 70 ? `${first.slice(0, 70)}…` : first) : `${field.itemLabel} ${i + 1}`;
  };

  return (
    <div role="group" aria-label={field.label}>
      <p className="label">{field.label}</p>
      {field.help && <p className="-mt-1 mb-2 text-soft">{field.help}</p>}
      <ol className="space-y-3">
        {items.map((item, i) => {
          const name = summary(item, i);
          const open = simple || opened.has(item._id);
          const toggle = () => setOpened((o) => { const n = new Set(o); if (!n.delete(item._id)) n.add(item._id); return n; });
          return (
            <li key={item._id} className="border-2 border-ink p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {simple ? <span className="text-soft">{field.itemLabel} {i + 1}</span> : (
                  <button type="button" aria-expanded={open} onClick={toggle} className="min-w-0 flex-1 text-left font-bold underline decoration-2 underline-offset-4">{name}</button>
                )}
                <span className="flex gap-2">
                  <button type="button" className={small} disabled={!i} onClick={() => move(i, -1)} aria-label={`Move ${name} up`}>Up</button>
                  <button type="button" className={small} disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${name} down`}>Down</button>
                  <button type="button" className={small} aria-label={`Remove ${name}`}
                    onClick={() => { if (simple || window.confirm(`Remove "${name}"?`)) onChange(items.filter((x) => x._id !== item._id)); }}>Remove</button>
                </span>
              </div>
              {open && <Fields fields={field.fields} data={item} onChange={(n, v) => update(item._id, n, v)} />}
            </li>
          );
        })}
      </ol>
      {items.length < field.max && <button type="button" className="btn btn-line mt-3 min-h-11 px-4 py-1.5" onClick={add}>Add {field.itemLabel.toLowerCase()}</button>}
    </div>
  );
}
