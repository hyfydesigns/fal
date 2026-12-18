import { PageIntro, TourCta } from "@/components/sections";
import { getContent } from "@/lib/content/get";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("services", "/services");

export default async function ServicesPage() {
  const page = await getContent("services");
  return (
    <>
      <PageIntro heading={page.heading} intro={page.intro} color="bg-sun" />
      <div className="wrap pt-24">
        {page.groups.map((g, i) => (
          <section key={i} className="grid gap-x-12 gap-y-5 border-t-[5px] border-ink py-10 md:grid-cols-[16rem_1fr]">
            <h2 className="text-3xl">{g.title}</h2>
            <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
              {g.items.map((s, j) => (
                <div key={j}><dt className="text-lg font-bold">{s.title}</dt><dd className="mt-1">{s.text}</dd></div>
              ))}
            </dl>
          </section>
        ))}
        {page.faqs.length > 0 && (
          <section className="pt-16">
            <h2 className="h-section">{page.faqHeading}</h2>
            <div className="mt-8 max-w-3xl border-t-2 border-ink">
              {page.faqs.map((f, i) => (
                <details key={i} className="group border-b-2 border-ink">
                  <summary className="flex list-none items-center justify-between gap-6 py-4 text-lg font-bold hover:underline [&::-webkit-details-marker]:hidden">
                    {f.question}
                    <span aria-hidden="true" className="relative size-4 shrink-0 before:absolute before:inset-x-0 before:top-1.5 before:h-1 before:bg-ink after:absolute after:inset-y-0 after:left-1.5 after:w-1 after:bg-ink group-open:after:hidden" />
                  </summary>
                  <p className="prose-line pb-5 whitespace-pre-line">{f.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}
      </div>
      <TourCta heading={page.ctaHeading} text={page.ctaText} label={page.ctaLabel} />
    </>
  );
}
