import Image from "next/image";
import Link from "next/link";
import type { Img } from "@/lib/content/defaults";

/** Colored band at the top of inner pages, with a puzzle knob joining it to the page. */
export function PageIntro({ heading, intro, color }: { heading: string; intro: string; color: string }) {
  return (
    <div className={`knob-down relative border-b-[5px] border-ink ${color}`} style={{ "--knob-x": "max(2rem, calc(50vw - 33rem))" } as React.CSSProperties}>
      <div className="wrap py-14 sm:py-20">
        <h1 className="h-display max-w-3xl">{heading}</h1>
        {intro && <p className="lead mt-5">{intro}</p>}
      </div>
    </div>
  );
}

export function TourCta({ heading, text, label }: { heading: string; text: string; label: string }) {
  if (!heading) return null;
  return (
    <section className="knob-down relative mt-24 border-y-[5px] border-ink bg-sun" style={{ "--knob-x": "calc(50% - 2.4rem)" } as React.CSSProperties}>
      <div className="wrap flex flex-col items-start justify-between gap-7 py-14 md:flex-row md:items-center">
        <div>
          <h2 className="h-section">{heading}</h2>
          <p className="lead mt-3">{text}</p>
        </div>
        <Link href="/tour" className="btn shrink-0 px-8 text-lg">{label}</Link>
      </div>
    </section>
  );
}

/** A framed photo. Renders nothing until one is uploaded in the admin. */
export function Photo({ image, className = "", sizes }: { image: Img; className?: string; sizes: string }) {
  if (!image.src) return null;
  return (
    <div className={`relative overflow-hidden border-[5px] border-ink bg-mist ${className}`}>
      <Image src={image.src} alt={image.alt} fill sizes={sizes} className="object-cover" />
    </div>
  );
}
