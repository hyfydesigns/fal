import Link from "next/link";
import type { Content } from "@/lib/content/defaults";
import { telHref } from "@/lib/util";
import { SmartLink } from "./smart-link";

export function Footer({ site }: { site: Content["site"] }) {
  return (
    <footer className="wrap grid gap-x-12 gap-y-10 pt-20 pb-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {site.logo.src && <img src={site.logo.src} alt="" className="h-20 w-auto" />}
        <p className="mt-5 max-w-sm">{site.footerText}</p>
      </div>
      <div>
        <h2 className="text-xl">Visit or call</h2>
        <address className="mt-3 not-italic">
          {site.street}<br />{site.cityStateZip}<br />
          <a className="text-link" href={telHref(site.phone)}>{site.phone}</a><br />
          <a className="text-link break-words" href={`mailto:${site.email}`}>{site.email}</a>
        </address>
        <dl className="mt-3">
          {site.hours.map((h, i) => (
            <div key={i}><dt className="inline">{h.days}, </dt><dd className="inline">{h.time}</dd></div>
          ))}
        </dl>
      </div>
      <nav aria-label="Footer">
        <h2 className="text-xl">Explore</h2>
        <ul className="mt-3 space-y-1.5">
          {[...site.nav, { label: site.tourButton, href: "/tour" }, ...site.social].map((item, i) => (
            <li key={i}><SmartLink className="text-link" href={item.href}>{item.label}</SmartLink></li>
          ))}
        </ul>
      </nav>
      <p className="border-t-2 border-ink pt-5 text-base sm:col-span-full">
        © {new Date().getFullYear()} {site.name}. {site.license}{site.license && "."}{" "}
        <Link href="/admin" className="underline" prefetch={false}>Staff sign in</Link>
      </p>
    </footer>
  );
}
