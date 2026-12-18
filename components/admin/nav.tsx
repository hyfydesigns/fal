"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Group = { title: string; links: { href: string; label: string; count?: number }[] };

export function AdminNav({ groups }: { groups: Group[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="mt-6 flex flex-wrap gap-x-10 gap-y-5 lg:block lg:space-y-6">
      {groups.map((g) => (
        <div key={g.title}>
          <p className="text-soft">{g.title}</p>
          <ul>
            {g.links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={path === l.href ? "page" : undefined}
                  className="flex items-center justify-between gap-3 py-1 font-bold hover:underline aria-[current=page]:underline aria-[current=page]:decoration-brick aria-[current=page]:decoration-4 aria-[current=page]:underline-offset-4">
                  {l.label}
                  {!!l.count && <span className="min-w-7 bg-sun px-2 text-center outline-2 outline-ink">{l.count}<span className="sr-only"> new</span></span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
