import "server-only";

export const emailConfigured = () => !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

/**
 * Sends a plain-text email through Resend. Returns false when email isn't set up or the send fails.
 * It never throws: the request is already saved, so a mail problem must not look like a failed booking.
 */
export async function sendEmail(mail: { to: string; subject: string; text: string; replyTo?: string }) {
  if (!emailConfigured()) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [mail.to],
        subject: mail.subject.replace(/\s+/g, " "),
        text: mail.text,
        reply_to: mail.replyTo,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("email: Resend answered", res.status, await res.text());
    return res.ok;
  } catch (error) {
    console.error("email: send failed", error);
    return false;
  }
}
