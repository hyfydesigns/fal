import Link from "next/link";
import { TourCard } from "@/components/admin/tour-card";
import { requireAdmin } from "@/lib/auth";
import { listTours } from "@/lib/tours/store";

export default async function Dashboard() {
  const admin = await requireAdmin();
  const tours = await listTours("upcoming");
  const waiting = tours.filter((t) => t.status === "requested");
  const next = tours.filter((t) => t.status === "confirmed").slice(0, 5);
  return (
    <>
      <h1 className="text-4xl">Hello, {admin.name}</h1>
      <h2 className="mt-10 text-2xl">Tour requests waiting for you</h2>
      {waiting.length ? <div className="mt-4 space-y-5">{waiting.map((t) => <TourCard key={t.id} tour={t} />)}</div> : <p className="mt-2">None right now.</p>}
      <h2 className="mt-12 text-2xl">Next confirmed tours</h2>
      {next.length ? <div className="mt-4 space-y-5">{next.map((t) => <TourCard key={t.id} tour={t} />)}</div> : <p className="mt-2">None yet.</p>}
      <p className="mt-8"><Link href="/admin/tours" className="text-link">See all tours</Link></p>
    </>
  );
}
