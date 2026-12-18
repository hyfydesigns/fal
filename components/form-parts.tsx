"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import type { FormState } from "@/app/(site)/actions";

/** Runs a server action without clearing the form, and moves focus to the first problem or the result. */
export function useForm(action: (state: FormState, form: FormData) => Promise<FormState>) {
  const [state, run, pending] = useActionState(action, {});
  const result = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok || state.error) result.current?.focus();
    else if (state.fields) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => run(data));
  };
  return { state, pending, result, formProps: { ref: form, onSubmit, noValidate: true } };
}

type Props = { name: string; label: string; error?: string; optional?: boolean; hint?: string };

const describe = ({ name, error, hint }: Props) =>
  [error && `${name}-error`, hint && `${name}-hint`].filter(Boolean).join(" ") || undefined;

function Wrapper({ name, label, error, optional, hint, children }: Props & { children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}{optional && <span className="font-normal text-soft"> (optional)</span>}</label>
      {hint && <p id={`${name}-hint`} className="-mt-1 mb-1.5 text-base text-soft">{hint}</p>}
      {children}
      {error && <FieldError id={`${name}-error`}>{error}</FieldError>}
    </div>
  );
}

export const FieldError = ({ id, children }: { id?: string; children: React.ReactNode }) => (
  <p id={id} className="mt-1.5 font-bold text-[#b3121a]">{children}</p>
);

export function Input({ type = "text", autoComplete, ...p }: Props & { type?: string; autoComplete?: string }) {
  return (
    <Wrapper {...p}>
      <input id={p.name} name={p.name} type={type} autoComplete={autoComplete} required={!p.optional}
        aria-invalid={!!p.error} aria-describedby={describe(p)} className="field" />
    </Wrapper>
  );
}
export function Textarea({ rows = 5, ...p }: Props & { rows?: number }) {
  return (
    <Wrapper {...p}>
      <textarea id={p.name} name={p.name} rows={rows} required={!p.optional}
        aria-invalid={!!p.error} aria-describedby={describe(p)} className="field" />
    </Wrapper>
  );
}
export function Select({ children, ...p }: Props & { children: React.ReactNode }) {
  return (
    <Wrapper {...p}>
      <select id={p.name} name={p.name} aria-describedby={describe(p)} className="field">{children}</select>
    </Wrapper>
  );
}

/** Hidden from people; bots tend to fill it in. */
export const Trap = () => (
  <div className="absolute -left-[9999px]" aria-hidden="true">
    <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
  </div>
);
