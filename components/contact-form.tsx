"use client";

import { sendMessage } from "@/app/(site)/actions";
import { FieldError, Input, Textarea, Trap, useForm } from "./form-parts";

type Props = { buttonLabel: string; successHeading: string; successText: string; phone: string };

export function ContactForm({ buttonLabel, successHeading, successText, phone }: Props) {
  const { state, pending, result, formProps } = useForm(sendMessage);
  if (state.ok) {
    return (
      <div ref={result} tabIndex={-1} role="status" className="tile bg-sun p-8">
        <h3 className="text-2xl">{successHeading}</h3>
        <p className="mt-2 whitespace-pre-line">{successText}</p>
      </div>
    );
  }
  return (
    <form {...formProps} className="relative space-y-5">
      {state.error && <div ref={result} tabIndex={-1} role="alert"><FieldError>{state.error} {phone}</FieldError></div>}
      <Input name="name" label="Your name" autoComplete="name" error={state.fields?.name} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input name="email" label="Email" type="email" autoComplete="email" error={state.fields?.email} />
        <Input name="phone" label="Phone" type="tel" autoComplete="tel" optional />
      </div>
      <Textarea name="message" label="Message" error={state.fields?.message} />
      <Trap />
      <button className="btn" disabled={pending}>{pending ? "Sending…" : buttonLabel}</button>
    </form>
  );
}
