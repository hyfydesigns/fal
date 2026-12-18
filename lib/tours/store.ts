import "server-only";
import { getContent } from "@/lib/content/get";
import { db } from "@/lib/db";
import { houstonToday, openDays, slotKey } from "./slots";

export const TOUR_STATUSES = ["requested", "confirmed", "completed", "cancelled"] as const;
export type TourStatus = (typeof TOUR_STATUSES)[number];
export type Tour = {
  id: string; date: string; time: string; parent_name: string; email: string; phone: string;
  child_age: string; program: string; notes: string; staff_notes: string; status: TourStatus; created_at: Date;
};
export type NewTour = Pick<Tour, "date" | "time" | "parent_name" | "email" | "phone" | "child_age" | "program" | "notes">;

type Sql = Pick<ReturnType<typeof db>, "unsafe"> & ReturnType<typeof db>;

async function bookedCounts(sql: Sql) {
  const rows = await sql<{ date: string; time: string; count: number }[]>`
    SELECT tour_date::text AS date, tour_time AS time, count(*)::int AS count FROM tours
    WHERE status <> 'cancelled' AND tour_date >= ${houstonToday()}::date GROUP BY 1, 2`;
  return new Map(rows.map((r) => [slotKey(r.date, r.time), r.count]));
}

export async function getOpenDays() {
  return openDays(await getContent("tourSettings"), await bookedCounts(db()));
}

/** Saves the request if the time is still open. Bookings take turns, so one spot can't go to two families. */
export async function createTour(tour: NewTour): Promise<boolean> {
  const settings = await getContent("tourSettings");
  return db().begin(async (tx) => {
    const sql = tx as unknown as Sql;
    await sql`SELECT pg_advisory_xact_lock(727002)`;
    const open = openDays(settings, await bookedCounts(sql));
    if (!open.some((d) => d.date === tour.date && d.times.includes(tour.time))) return false;
    await sql`
      INSERT INTO tours (tour_date, tour_time, parent_name, email, phone, child_age, program, notes)
      VALUES (${tour.date}::date, ${tour.time}, ${tour.parent_name}, ${tour.email}, ${tour.phone},
              ${tour.child_age}, ${tour.program}, ${tour.notes})`;
    return true;
  }) as Promise<boolean>;
}

export async function listTours(view: "upcoming" | "past") {
  const today = houstonToday();
  const sql = db();
  const columns = sql`id, tour_date::text AS date, tour_time AS time, parent_name, email, phone, child_age, program,
    notes, staff_notes, status, created_at`;
  return view === "upcoming"
    ? sql<Tour[]>`SELECT ${columns} FROM tours WHERE tour_date >= ${today}::date AND status IN ('requested', 'confirmed')
        ORDER BY tour_date, tour_time`
    : sql<Tour[]>`SELECT ${columns} FROM tours WHERE tour_date < ${today}::date OR status IN ('completed', 'cancelled')
        ORDER BY tour_date DESC, tour_time DESC LIMIT 200`;
}
