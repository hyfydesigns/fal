import Link from "next/link";
import { Puzzle, TILE_COLORS } from "@/components/puzzle";
import { Photo, TourCta } from "@/components/sections";
import { getContent } from "@/lib/content/get";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("home", "/");

export default async function HomePage() {
  const [home, services] = await Promise.all([getContent("home"), getContent("services")]);
  const gallery = home.gallery.filter((g) => g.photo.src);
  return (
    <>
      <section className="wrap grid items-center gap-x-14 gap-y-6 pt-12 pb-8 lg:grid-cols-[1.05fr_1fr] lg:pt-10">
        <div>
          <h1 className="h-display">{home.heading}</h1>
          <p className="lead mt-6">{home.intro}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/tour" className="btn px-8 text-lg">{home.primaryLabel}</Link>
            {home.secondaryLabel && <Link href="/programs" className="btn btn-line px-8 text-lg">{home.secondaryLabel}</Link>}
          </div>
        </div>
        <Puzzle pieces={home.pieces} />
      </section>

      {home.facts.length > 0 && (
        <div className="wrap">
          <dl className="grid gap-x-8 gap-y-5 border-y-[5px] border-ink py-6 sm:grid-cols-2 lg:flex lg:justify-between">
            {home.facts.map((f, i) => (
              <div key={i}><dt className="text-base text-soft">{f.label}</dt><dd className="font-bold">{f.value}</dd></div>
            ))}
          </dl>
        </div>
      )}

      <section className="wrap pt-20">
        <h2 className="h-section">{home.approachHeading}</h2>
        <p className="lead mt-4">{home.approachIntro}</p>
        <div className="trio mt-10">
          {home.approach.map((a, i) => (
            <div key={i} className={`tile ${TILE_COLORS[i % 3]}`}>
              <h3 className="text-2xl">{a.title}</h3>
              <p className="mt-3">{a.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap pt-24">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <h2 className="h-section">{home.servicesHeading}</h2>
            <p className="lead mt-4">{home.servicesIntro}</p>
          </div>
          {home.servicesLink && <Link href="/services" className="text-link text-lg">{home.servicesLink}</Link>}
        </div>
        <div className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
          {services.groups.map((g, i) => (
            <div key={i}>
              <h3 className="border-b-[5px] border-ink pb-3 text-xl">{g.title}</h3>
              <ul className="mt-3 space-y-1.5">{g.items.map((s, j) => <li key={j}>{s.title}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      {gallery.length > 0 && (
        <section className="wrap pt-24">
          <h2 className="h-section">{home.galleryHeading}</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((g, i) => <Photo key={i} image={g.photo} className="aspect-[4/3]" sizes="(min-width: 64rem) 22rem, (min-width: 40rem) 50vw, 100vw" />)}
          </div>
        </section>
      )}

      {home.reviews.length > 0 && (
        <section className="wrap pt-24">
          <h2 className="h-section">{home.reviewsHeading}</h2>
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            {home.reviews.map((r, i) => (
              <figure key={i} className="border-l-[5px] border-brick pl-6">
                <blockquote className="text-lg whitespace-pre-line">{r.quote}</blockquote>
                <figcaption className="mt-3 font-bold">{r.name}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <TourCta heading={home.ctaHeading} text={home.ctaText} label={home.ctaLabel} />
    </>
  );
}
