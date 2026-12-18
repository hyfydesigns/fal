import { TILE_COLORS } from "@/components/puzzle";
import { PageIntro, Photo, TourCta } from "@/components/sections";
import { SmartLink } from "@/components/smart-link";
import { getContent } from "@/lib/content/get";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("about", "/about");

export default async function AboutPage() {
  const page = await getContent("about");
  return (
    <>
      <PageIntro heading={page.heading} intro={page.intro} color="bg-brick" />
      <section className={`wrap grid items-start gap-12 pt-24 ${page.photo.src ? "lg:grid-cols-2" : ""}`}>
        <div>
          <h2 className="h-section">{page.storyHeading}</h2>
          <div className="prose-line mt-6 space-y-4 text-lg">
            {page.story.split(/\n\s*\n/).filter(Boolean).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
          </div>
        </div>
        <Photo image={page.photo} className="aspect-[4/3]" sizes="(min-width: 64rem) 34rem, 100vw" />
      </section>

      <section className="wrap pt-20">
        <h2 className="h-section">{page.valuesHeading}</h2>
        <dl className="mt-8 grid gap-x-12 gap-y-9 sm:grid-cols-2">
          {page.values.map((v, i) => (
            <div key={i} className="border-t-[5px] border-ink pt-4">
              <dt className="font-slab text-2xl">{v.title}</dt><dd className="mt-2">{v.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      {page.team.length > 0 && (
        <section className="wrap pt-20">
          <h2 className="h-section">{page.teamHeading}</h2>
          <ul className="mt-8 grid gap-10 lg:grid-cols-2">
            {page.team.map((t, i) => (
              <li key={i} className="flex gap-6">
                {t.photo.src ? (
                  <Photo image={t.photo} className="size-28 shrink-0 sm:size-36" sizes="9rem" />
                ) : (
                  <div aria-hidden="true" className={`tile grid size-20 shrink-0 place-items-center font-slab text-4xl sm:size-28 ${TILE_COLORS[i % 3]}`}>
                    {t.name.replace(/^(mr|mrs|ms|miss|dr)\.?\s+/i, "").charAt(0)}
                  </div>
                )}
                <div>
                  <h3 className="text-2xl">{t.name}</h3>
                  <p className="font-bold">{t.role}</p>
                  <p className="mt-2 whitespace-pre-line">{t.bio}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {page.licenseHeading && (
        <section className="wrap pt-20">
          <div className="tile p-7 sm:p-10">
            <h2 className="text-3xl">{page.licenseHeading}</h2>
            <p className="prose-line mt-3 text-lg">{page.licenseText}</p>
            {page.licenseLink && <p className="mt-4"><SmartLink href={page.licenseLink} className="text-link">{page.licenseLinkLabel}</SmartLink></p>}
          </div>
        </section>
      )}
      <TourCta heading={page.ctaHeading} text={page.ctaText} label={page.ctaLabel} />
    </>
  );
}
