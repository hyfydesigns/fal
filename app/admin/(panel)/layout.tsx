import Link from "next/link";
import { AdminNav } from "@/components/admin/nav";
import { NoticeProvider } from "@/components/admin/notice";
import { requireAdmin } from "@/lib/auth";
import { pageSchema, schema, type ContentKey } from "@/lib/content/schema";
import { db } from "@/lib/db";
import { signOut } from "../actions";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [counts] = await db()<{ tours: number; messages: number }[]>`
    SELECT (SELECT count(*)::int FROM tours WHERE status = 'requested' AND tour_date >= (now() AT TIME ZONE 'America/Chicago')::date) AS tours,
           (SELECT count(*)::int FROM messages WHERE NOT handled) AS messages`;
  const pages = (Object.keys(schema) as ContentKey[]).filter((k) => k !== "tourSettings");
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[16rem_1fr]">
      <div className="border-b-[5px] border-ink p-5 lg:border-r-[5px] lg:border-b-0">
        <div className="lg:sticky lg:top-5">
          <Link href="/admin">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Admin home" className="h-16 w-auto" />
          </Link>
          <AdminNav
            groups={[
              {
                title: "Families",
                links: [
                  { href: "/admin/tours", label: "Tours", count: counts.tours },
                  { href: "/admin/messages", label: "Messages", count: counts.messages },
                  { href: "/admin/content/tourSettings", label: "Tour times" },
                ],
              },
              { title: "Website", links: pages.map((k) => ({ href: `/admin/content/${k}`, label: pageSchema(k).title })) },
              { title: "Settings", links: [{ href: "/admin/team", label: "Staff access" }] },
            ]}
          />
          <div className="mt-6 border-t-2 border-ink pt-4">
            <p className="break-words">{admin.name}</p>
            <form action={signOut}><button className="text-link">Sign out</button></form>
            <p className="mt-2"><Link href="/" className="text-link">View the website</Link></p>
          </div>
        </div>
      </div>
      <main className="min-w-0 px-5 py-8 sm:px-10"><div className="max-w-4xl"><NoticeProvider>{children}</NoticeProvider></div></main>
    </div>
  );
}
