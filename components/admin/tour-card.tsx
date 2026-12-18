"use client";

import { useState } from "react";
import { deleteTour, saveTourNotes, setTourStatus } from "@/app/admin/actions";
import { formatDate, formatTime } from "@/lib/tours/slots";
import type { Tour } from "@/lib/tours/store";
import { telHref } from "@/lib/util";
import { ActionButton } from "./action-button";

const STATUS = {
  requested: ["Waiting for you", "bg-sun"],
  confirmed: ["Confirmed", "bg-sky"],
  completed: ["Completed", "bg-mist"],
  cancelled: ["Cancelled", "bg-mist"],
} as const;

export function TourCard({ tour }: { tour: Tour }) {
  const [notes, setNotes] = useState(tour.staff_notes);
  const [label, color] = STATUS[tour.status];
  const active = tour.status === "requested" || tour.status === "confirmed";
  return (
    <article className="border-2 border-ink">
      <div className={`flex flex-wrap items-center justify-between gap-x-6 border-b-2 border-ink px-5 py-2.5 ${color}`}>
        <h3 className="text-xl">{formatDate(tour.date)}, {formatTime(tour.time)}</h3>
        <p className="font-bold">{label}</p>
      </div>
      <div className="p-5">
        <p className="text-lg font-bold">{tour.parent_name}</p>
        <p className="flex flex-wrap gap-x-5">
          <a className="text-link" href={telHref(tour.phone)}>{tour.phone}</a>
          <a className="text-link break-all" href={`mailto:${tour.email}`}>{tour.email}</a>
        </p>
        <p className="mt-2">Child&apos;s age: {tour.child_age}. Program: {tour.program || "not sure yet"}.</p>
        {tour.notes && <p className="mt-2 break-words whitespace-pre-line">{tour.notes}</p>}
        <label className="mt-4 block">
          <span className="label">Staff notes</span>
          <textarea className="field" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
        <div className="mt-4 flex flex-wrap gap-3">
          {tour.status === "requested" && <ActionButton primary action={() => setTourStatus(tour.id, "confirmed")}>Confirm tour</ActionButton>}
          {tour.status === "confirmed" && <ActionButton primary action={() => setTourStatus(tour.id, "completed")}>Mark completed</ActionButton>}
          {notes !== tour.staff_notes && <ActionButton action={() => saveTourNotes(tour.id, notes)}>Save note</ActionButton>}
          {active && <ActionButton action={() => setTourStatus(tour.id, "cancelled")} confirm="Cancel this tour? The time will open up for other families.">Cancel tour</ActionButton>}
          {!active && <ActionButton action={() => deleteTour(tour.id)} confirm="Delete this tour and the family's details? This can't be undone.">Delete</ActionButton>}
        </div>
      </div>
    </article>
  );
}
