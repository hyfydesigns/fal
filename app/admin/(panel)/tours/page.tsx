import Link from "next/link";
import { TourCard } from "@/components/admin/tour-card";
import { requireAdmin } from "@/lib/auth";
import { emailConfigured } from "@/lib/email";
import { listTours } from "@/lib/tours/store";

export default async function ToursPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  await requireAdmin();
  const past = (await searchParams).view === "past";
  const tours = await listTours(past ? "past" : "upcoming");
  const tab = "border-b-4 border-transparent pb-1 font-bold aria-[current=page]:border-brick";
  return (
    <>
      <h1 className="text-4xl">Tours</h1>
      {!emailConfigured() && (
        <p className="mt-4 border-2 border-ink bg-mist p-4">Email isn&apos;t set up, so families won&apos;t get automatic messages. Call them to confirm.</p>
      )}
      <nav aria-label="Tours" className="mt-6 flex gap-6">
        <Link href="/admin/tours" className={tab} aria-current={past ? undefined : "page"}>Upcoming</Link>
        <Link href="/admin/tours?view=past" className={tab} aria-current={past ? "page" : undefined}>Past and cancelled</Link>
      </nav>
      <div className="mt-6 space-y-5">
        {tours.map((t) => <TourCard key={t.id} tour={t} />)}
        {!tours.length && <p>{past ? "No past tours yet." : "No upcoming tours. New requests from the website show up here."}</p>}
      </div>
    </>
  );
}
