import { TILE_COLORS } from "@/components/puzzle";
import { PageIntro, Photo, TourCta } from "@/components/sections";
import { getContent } from "@/lib/content/get";
import { pageMetadata } from "@/lib/metadata";
import { slugify } from "@/lib/util";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("programs", "/programs");

export default async function ProgramsPage() {
  const page = await getContent("programs");
  return (
    <>
      <PageIntro heading={page.heading} intro={page.intro} color="bg-sky" />
      <div className="wrap pt-24">
        {page.items.map((p, i) => {
          const last = i === page.items.length - 1;
          return (
            <section key={i} id={slugify(p.title)} className="grid md:grid-cols-[20rem_1fr]">
              <div className={`tile p-7 pt-14 ${i ? "md:border-t-0" : ""} ${last ? "" : "knob-down"} ${TILE_COLORS[(i + 1) % 3]}`}>
                <h2 className="text-3xl">{p.title}</h2>
                <p className="mt-2 text-lg">{p.ages}</p>
              </div>
              <div className={`grid items-start gap-8 pt-14 pb-14 md:py-10 md:pl-12 ${p.photo.src ? "lg:grid-cols-[1fr_16rem]" : ""}`}>
                <div>
                  <p className="prose-line text-lg whitespace-pre-line">{p.text}</p>
                  <ul className="mt-5 space-y-2">
                    {p.points.map((x, j) => (
                      <li key={j} className="flex gap-3"><span aria-hidden="true" className="mt-2 size-3 shrink-0 bg-ink" />{x.text}</li>
                    ))}
                  </ul>
                </div>
                <Photo image={p.photo} className="aspect-[4/3]" sizes="(min-width: 64rem) 16rem, 100vw" />
              </div>
            </section>
          );
        })}
      </div>
      <TourCta heading={page.ctaHeading} text={page.ctaText} label={page.ctaLabel} />
    </>
  );
}
