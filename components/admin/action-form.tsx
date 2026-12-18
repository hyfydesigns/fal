"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import type { Result } from "@/app/admin/actions";

type Props = { action: (state: Result, form: FormData) => Promise<Result>; button: string; busy: string; children: React.ReactNode };

export function ActionForm({ action, button, busy, children }: Props) {
  const [state, run, pending] = useActionState(action, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) form.current?.reset(); }, [state]);
  return (
    <form ref={form} className="space-y-4" onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      startTransition(() => run(data));
    }}>
      {children}
      <p role="status" className={`font-bold ${state.error ? "text-[#b3121a]" : ""}`}>{state.error ?? state.ok}</p>
      <button className="btn" disabled={pending}>{pending ? busy : button}</button>
    </form>
  );
}

export function FormField({ name, id = name, label, type = "text", autoComplete, hint }: {
  name: string; id?: string; label: string; type?: string; autoComplete: string; hint?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} name={name} type={type} autoComplete={autoComplete} required className="field" aria-describedby={hint && `${id}-hint`} />
      {hint && <p id={`${id}-hint`} className="mt-1 text-soft">{hint}</p>}
    </div>
  );
}
