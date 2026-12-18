// Booking rules. Dates are "YYYY-MM-DD" and times "HH:MM", always in Houston time.

export const TIME_ZONE = "America/Chicago";

export type TourSettings = {
  enabled: boolean;
  days: number[];
  times: { time: string }[];
  closed: { date: string }[];
  capacity: number;
  noticeHours: number;
  daysAhead: number;
};
export type OpenDay = { date: string; times: string[] };

const formatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

/** The wall clock in Houston as "YYYY-MM-DDTHH:MM", which sorts in time order. */
export function houstonClock(at: Date) {
  const p = Object.fromEntries(formatter.formatToParts(at).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
export const houstonToday = (now = new Date()) => houstonClock(now).slice(0, 10);

export const slotKey = (date: string, time: string) => `${date}T${time}`;

/** Days that still have open times. `booked` counts active tours by slotKey. */
export function openDays(settings: TourSettings, booked: Map<string, number>, now = new Date()): OpenDay[] {
  if (!settings.enabled) return [];
  const earliest = houstonClock(new Date(now.getTime() + settings.noticeHours * 3_600_000));
  const closed = new Set(settings.closed.map((c) => c.date));
  const times = [...new Set(settings.times.map((t) => t.time).filter(Boolean))].sort();
  const cursor = new Date(`${houstonToday(now)}T00:00:00Z`);
  const days: OpenDay[] = [];
  for (let i = 0; i <= settings.daysAhead; i++, cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const date = cursor.toISOString().slice(0, 10);
    if (!settings.days.includes(cursor.getUTCDay()) || closed.has(date)) continue;
    const open = times.filter((time) => {
      const key = slotKey(date, time);
      return key >= earliest && (booked.get(key) ?? 0) < settings.capacity;
    });
    if (open.length) days.push({ date, times: open });
  }
  return days;
}

export function formatDate(date: string, options: Intl.DateTimeFormatOptions = { weekday: "long", month: "long", day: "numeric" }) {
  return new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}
export function formatTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
