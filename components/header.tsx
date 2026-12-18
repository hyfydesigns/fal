"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { telHref } from "@/lib/util";
import { SmartLink } from "./smart-link";

type Props = {
  logo: { src: string; alt: string };
  name: string;
  phone: string;
  nav: { label: string; href: string }[];
  tourButton: string;
};

export function Header({ logo, name, phone, nav, tourButton }: Props) {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className="sticky top-0 z-30 border-b-[5px] border-ink bg-white">
      <div className="wrap flex items-center justify-between gap-6 py-2.5">
        <Link href="/" className="shrink-0">
          {logo.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo.src} alt={logo.alt || name} className="h-14 w-auto sm:h-16" />
          ) : (
            <span className="font-slab text-2xl">{name}</span>
          )}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 nav:flex">
          {nav.map((item) => (
            <SmartLink
              key={item.href + item.label}
              href={item.href}
              aria-current={path === item.href ? "page" : undefined}
              className="border-b-4 border-transparent py-1 font-bold hover:border-sky aria-[current=page]:border-brick"
            >
              {item.label}
            </SmartLink>
          ))}
          <Link href="/tour" className="btn">{tourButton}</Link>
        </nav>

        <div className="flex items-center gap-3 nav:hidden">
          <a href={telHref(phone)} className="btn btn-line min-h-11 px-4 py-1.5">Call</a>
          <button
            type="button"
            className="btn min-h-11 px-4 py-1.5"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(!open)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      <nav id="mobile-menu" aria-label="Main" hidden={!open} className="border-t-2 border-ink nav:hidden">
        <div className="wrap flex flex-col py-3">
          {nav.map((item) => (
            <SmartLink
              key={item.href + item.label}
              href={item.href}
              aria-current={path === item.href ? "page" : undefined}
              className="border-b border-ink/20 py-3 font-slab text-xl aria-[current=page]:underline aria-[current=page]:decoration-brick aria-[current=page]:decoration-4 aria-[current=page]:underline-offset-4"
            >
              {item.label}
            </SmartLink>
          ))}
          <Link href="/tour" className="btn my-4">{tourButton}</Link>
        </div>
      </nav>
    </header>
  );
}
