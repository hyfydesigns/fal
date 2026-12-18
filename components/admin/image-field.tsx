"use client";

import { useId, useState } from "react";

type Value = { src: string; alt: string };
type Props = { label: string; help?: string; value: Value; onChange: (value: Value) => void };

/** Shrinks a photo before sending it, because phone photos are larger than the host accepts. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const keepsTransparency = file.type !== "image/jpeg";
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, keepsTransparency ? "image/webp" : "image/jpeg", 0.9));
    return blob ?? file;
  } catch {
    return file; // the server decides whether it can read it
  }
}

export function ImageField({ label, help, value, onChange }: Props) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(file: File) {
    setBusy(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", await shrink(file), file.name);
      const res = await fetch("/api/admin/media", { method: "POST", body });
      const out = await res.json().catch(() => ({ error: "The upload failed. Try a smaller photo." }));
      if (out.src) onChange({ ...value, src: out.src });
      else setError(out.error);
    } catch {
      setError("The upload failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div role="group" aria-label={label}>
      <p className="label">{label}</p>
      <div className="flex flex-wrap items-start gap-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value.src && <img src={value.src} alt="" className="max-h-36 max-w-56 border-2 border-ink" />}
        <div className="min-w-60 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor={id} className="btn btn-line min-h-11 px-4 py-1.5 focus-within:outline-3 focus-within:outline-ink">
              {busy ? "Uploading…" : value.src ? "Replace photo" : "Upload photo"}
              <input id={id} type="file" accept="image/*" className="sr-only" disabled={busy}
                onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void upload(f); }} />
            </label>
            {value.src && <button type="button" className="text-link" onClick={() => onChange({ src: "", alt: value.alt })}>Remove photo</button>}
          </div>
          {error && <p role="alert" className="font-bold text-[#b3121a]">{error}</p>}
          {value.src && (
            <label className="block">
              <span className="label">What the photo shows</span>
              <input className="field" maxLength={300} value={value.alt} onChange={(e) => onChange({ ...value, alt: e.target.value })} />
              <span className="mt-1 block text-soft">Read aloud to visitors who can&apos;t see it.</span>
            </label>
          )}
        </div>
      </div>
      {help && <p className="mt-1 text-soft">{help}</p>}
    </div>
  );
}
