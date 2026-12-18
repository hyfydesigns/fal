"use server";

import { after } from "next/server";
import { getContent } from "@/lib/content/get";
import { db, hasDatabase } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { allow, visitorKey } from "@/lib/rate-limit";
import { formatDate, formatTime, type OpenDay } from "@/lib/tours/slots";
import { createTour, getOpenDays } from "@/lib/tours/store";
import { formText, isEmail, siteUrl } from "@/lib/util";

export type FormState = { ok?: boolean; error?: string; fields?: Record<string, string>; days?: OpenDay[]; summary?: string };

const FAILED = "Something went wrong on our side and nothing was sent. Please try again or call us.";
const TOO_MANY = "That's a lot of requests in a short time. Please wait an hour or call us.";

// People never see this field, so a value means a bot. Bots are told it worked.
const isBot = (form: FormData) => formText(form, "website", 100) !== "";
const phoneDigits = (v: string) => v.replace(/\D/g, "").length;

async function staffInbox() {
  const site = await getContent("site");
  return { site, to: site.notifyEmail || site.email };
}

export async function bookTour(_: FormState, form: FormData): Promise<FormState> {
  if (isBot(form)) return { ok: true };
  const tour = {
    date: formText(form, "date", 10),
    time: formText(form, "time", 5),
    parent_name: formText(form, "name", 120),
    email: formText(form, "email", 200),
    phone: formText(form, "phone", 40),
    child_age: formText(form, "childAge", 80),
    program: formText(form, "program", 120),
    notes: formText(form, "notes", 1500),
  };
  const fields: Record<string, string> = {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tour.date) || !/^\d{2}:\d{2}$/.test(tour.time)) fields.slot = "Choose a day and a time.";
  if (!tour.parent_name) fields.name = "Enter your name.";
  if (!isEmail(tour.email)) fields.email = "Enter an email address like name@example.com.";
  if (phoneDigits(tour.phone) < 10) fields.phone = "Enter a phone number with area code.";
  if (!tour.child_age) fields.childAge = "Enter your child's age.";
  if (Object.keys(fields).length) return { fields };

  try {
    if (!hasDatabase()) return { error: FAILED };
    if (!(await allow(`tour:${await visitorKey()}`, 6, 60))) return { error: TOO_MANY };
    if (!(await createTour(tour))) {
      return { fields: { slot: "That time was just taken. Please choose another." }, days: await getOpenDays() };
    }
  } catch (error) {
    console.error("bookTour", error);
    return { error: FAILED };
  }

  const when = `${formatDate(tour.date)} at ${formatTime(tour.time)}`;
  after(async () => {
    const { site, to } = await staffInbox();
    await Promise.all([
      sendEmail({
        to,
        replyTo: tour.email,
        subject: `Tour request: ${tour.parent_name}, ${when}`,
        text: `${tour.parent_name} asked for a tour on ${when}.\n\nPhone: ${tour.phone}\nEmail: ${tour.email}\nChild's age: ${tour.child_age}\nProgram: ${tour.program || "Not sure yet"}\nNotes: ${tour.notes || "None"}\n\nConfirm it here: ${siteUrl()}/admin/tours`,
      }),
      sendEmail({
        to: tour.email,
        replyTo: to,
        subject: `We received your tour request for ${when}`,
        text: `Hello,\n\nThank you for asking to visit ${site.name}. We have your request for ${when} and will contact you to confirm.\n\n${site.street}, ${site.cityStateZip}\n${site.phone}`,
      }),
    ]);
  });
  return { ok: true, summary: when };
}

export async function sendMessage(_: FormState, form: FormData): Promise<FormState> {
  if (isBot(form)) return { ok: true };
  const name = formText(form, "name", 120);
  const email = formText(form, "email", 200);
  const phone = formText(form, "phone", 40);
  const message = formText(form, "message", 4000);
  const fields: Record<string, string> = {};
  if (!name) fields.name = "Enter your name.";
  if (!isEmail(email)) fields.email = "Enter an email address like name@example.com.";
  if (!message) fields.message = "Write a message.";
  if (Object.keys(fields).length) return { fields };

  try {
    if (!hasDatabase()) return { error: FAILED };
    if (!(await allow(`message:${await visitorKey()}`, 6, 60))) return { error: TOO_MANY };
    await db()`INSERT INTO messages (name, email, phone, message) VALUES (${name}, ${email}, ${phone}, ${message})`;
  } catch (error) {
    console.error("sendMessage", error);
    return { error: FAILED };
  }
  after(async () => {
    const { to } = await staffInbox();
    await sendEmail({
      to,
      replyTo: email,
      subject: `Website message from ${name}`,
      text: `${message}\n\n${name}\n${email}\n${phone}\n\nAll messages: ${siteUrl()}/admin/messages`,
    });
  });
  return { ok: true };
}
