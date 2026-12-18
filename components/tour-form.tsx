"use client";

import { useState } from "react";
import { bookTour } from "@/app/(site)/actions";
import { formatDate, formatTime, type OpenDay } from "@/lib/tours/slots";
import { telHref } from "@/lib/util";
import { FieldError, Input, Select, Textarea, Trap, useForm } from "./form-parts";

type Props = {
  days: OpenDay[];
  today: string;
  programs: string[];
  phone: string;
  text: { button: string; successHeading: string; successText: string; unavailable: string };
};

export function TourForm({ days: initialDays, today, programs, phone, text }: Props) {
  const { state, pending, result, formProps } = useForm(bookTour);
  const days = state.days ?? initialDays;
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const times = days.find((d) => d.date === date)?.times ?? [];
  const chosenTime = times.includes(time) ? time : ""; // dropped if someone else just took it

  if (state.ok) {
    return (
      <div ref={result} tabIndex={-1} role="status" className="tile bg-sun p-8 sm:p-10">
        <h2 className="h-section">{text.successHeading}</h2>
        {state.summary && <p className="mt-4 text-xl font-bold">{state.summary}</p>}
        <p className="mt-2 text-lg whitespace-pre-line">{text.successText}</p>
        <a href={telHref(phone)} className="btn mt-6">Call {phone}</a>
      </div>
    );
  }
  if (!days.length) {
    return (
      <div className="tile p-8 sm:p-10">
        <p className="text-lg">{text.unavailable}</p>
        <a href={telHref(phone)} className="btn mt-6">Call {phone}</a>
      </div>
    );
  }
  return (
    <form {...formProps} className="relative space-y-10">
      {state.error && <div ref={result} tabIndex={-1} role="alert"><FieldError>{state.error} {phone}</FieldError></div>}

      <section aria-labelledby="pick-day">
        <h2 id="pick-day" className="text-3xl">Pick a day</h2>
        <Calendar days={days} today={today} selected={date} onSelect={(d) => { setDate(d); setTime(""); }} />
      </section>

      <section aria-labelledby="pick-time">
        <h2 id="pick-time" className="text-3xl">Pick a time</h2>
        {times.length ? (
          <>
            <p className="mt-2">{formatDate(date)}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {times.map((t) => (
                <button key={t} type="button" aria-pressed={t === chosenTime} onClick={() => setTime(t)}
                  className="min-h-12 border-[3px] border-ink px-5 font-bold hover:bg-mist aria-pressed:bg-sky">
                  {formatTime(t)}
                </button>
              ))}
            </div>
          </>
        ) : <p className="mt-2">Choose a day to see its open times.</p>}
        {state.fields?.slot && !pending && !chosenTime && (
          <div tabIndex={-1} aria-invalid="true" role="alert"><FieldError>{state.fields.slot}</FieldError></div>
        )}
      </section>
      <input type="hidden" name="date" value={date} />
      <input type="hidden" name="time" value={chosenTime} />

      <section aria-labelledby="your-details" className="space-y-5">
        <h2 id="your-details" className="text-3xl">Your details</h2>
        <Input name="name" label="Your name" autoComplete="name" error={state.fields?.name} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input name="email" label="Email" type="email" autoComplete="email" error={state.fields?.email} />
          <Input name="phone" label="Phone" type="tel" autoComplete="tel" error={state.fields?.phone} />
          <Input name="childAge" label="Child's age" error={state.fields?.childAge} />
          <Select name="program" label="Program">
            <option value="">Not sure yet</option>
            {programs.map((p) => <option key={p}>{p}</option>)}
          </Select>
        </div>
        <Textarea name="notes" label="Anything we should know?" rows={3} optional />
        <Trap />
      </section>
      <button className="btn px-8 text-lg" disabled={pending}>{pending ? "Sending…" : text.button}</button>
    </form>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

function Calendar({ days, today, selected, onSelect }: { days: OpenDay[]; today: string; selected: string; onSelect: (date: string) => void }) {
  const open = new Set(days.map((d) => d.date));
  const months = [...new Set(days.map((d) => d.date.slice(0, 7)))];
  const [index, setIndex] = useState(0);
  const month = months[Math.min(index, months.length - 1)];
  const [year, m] = month.split("-").map(Number);
  const blanks = new Date(Date.UTC(year, m - 1, 1)).getUTCDay();
  const count = new Date(Date.UTC(year, m, 0)).getUTCDate();
  const step = "btn btn-line min-h-11 px-4 py-1.5 disabled:border-ink/25 disabled:bg-white disabled:text-ink/40";

  return (
    <div className="tile mt-5 max-w-xl p-3 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <button type="button" className={step} disabled={index <= 0} onClick={() => setIndex(index - 1)}>Earlier</button>
        <p className="font-slab text-xl" aria-live="polite">{formatDate(`${month}-01`, { month: "long", year: "numeric" })}</p>
        <button type="button" className={step} disabled={index >= months.length - 1} onClick={() => setIndex(index + 1)}>Later</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d} aria-hidden="true" className="pb-1 text-base text-soft">{d}</div>)}
        {Array.from({ length: count }, (_, i) => {
          const date = `${month}-${pad(i + 1)}`;
          return (
            <button key={date} type="button" disabled={!open.has(date)} aria-pressed={date === selected}
              aria-label={`${formatDate(date)}${open.has(date) ? "" : ", no tours"}`} aria-current={date === today ? "date" : undefined}
              onClick={() => onSelect(date)} style={i ? undefined : { gridColumnStart: blanks + 1 }}
              className="aspect-square min-h-10 w-full border-2 border-ink font-bold hover:bg-mist disabled:border-transparent disabled:bg-transparent disabled:font-normal disabled:text-ink/45 aria-pressed:bg-sky">
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
