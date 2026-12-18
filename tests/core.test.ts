import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanContent, findBadLinks } from "../lib/content/clean.ts";
import { defaults } from "../lib/content/defaults.ts";
import { pageSchema, schema, type ContentKey } from "../lib/content/schema.ts";
import { formatTime, houstonClock, openDays, slotKey, type TourSettings } from "../lib/tours/slots.ts";

const settings: TourSettings = {
  enabled: true, days: [1, 2, 3, 4, 5], times: [{ time: "15:30" }, { time: "09:30" }],
  closed: [], capacity: 1, noticeHours: 24, daysAhead: 7,
};
const friday = new Date("2026-12-18T16:00:00Z"); // 10:00 AM in Houston

test("built-in content matches the schema exactly, so every field is editable", () => {
  for (const key of Object.keys(schema) as ContentKey[]) {
    assert.deepEqual(cleanContent(pageSchema(key), defaults[key]), defaults[key], key);
  }
});

test("unsafe links and foreign images are removed", () => {
  const out = cleanContent(pageSchema("site"), {
    announcementLink: "javascript:alert(1)", logo: { src: "https://evil.test/x.png", alt: "x" }, extra: 1,
  });
  assert.equal(out.announcementLink, "");
  assert.deepEqual(out.logo, { src: "", alt: "x" });
  assert.ok(!("extra" in out));
  assert.equal(cleanContent(pageSchema("site"), { announcementLink: "//evil.test" }).announcementLink, "");
  assert.deepEqual(findBadLinks(pageSchema("site"), { nav: [{ href: "tour" }, { href: "/ok" }] }), ["tour"]);
});

test("tours skip weekends and respect notice", () => {
  const days = openDays(settings, new Map(), friday);
  assert.deepEqual(days.map((d) => d.date), ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25"]);
  assert.deepEqual(days[0].times, ["09:30", "15:30"]);
  const short = openDays({ ...settings, noticeHours: 1 }, new Map(), friday);
  assert.deepEqual(short[0], { date: "2026-12-18", times: ["15:30"] });
});

test("full times, closed dates and the off switch are honored", () => {
  const booked = new Map([[slotKey("2026-12-21", "09:30"), 1]]);
  assert.deepEqual(openDays(settings, booked, friday)[0].times, ["15:30"]);
  assert.deepEqual(openDays({ ...settings, capacity: 2 }, booked, friday)[0].times, ["09:30", "15:30"]);
  assert.equal(openDays({ ...settings, closed: [{ date: "2026-12-21" }] }, new Map(), friday)[0].date, "2026-12-22");
  assert.deepEqual(openDays({ ...settings, enabled: false }, new Map(), friday), []);
});

test("Houston time is used, including late evening and summer time", () => {
  assert.equal(houstonClock(new Date("2026-12-19T04:30:00Z")), "2026-12-18T22:30");
  assert.equal(houstonClock(new Date("2026-07-01T05:00:00Z")), "2026-07-01T00:00");
  assert.equal(formatTime("00:05"), "12:05 AM");
  assert.equal(formatTime("15:30"), "3:30 PM");
});
