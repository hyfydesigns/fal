import { ContactForm } from "@/components/contact-form";
import { PageIntro } from "@/components/sections";
import { getContent } from "@/lib/content/get";
import { pageMetadata } from "@/lib/metadata";
import { directionsHref, telHref } from "@/lib/util";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("contact", "/contact");

export default async function ContactPage() {
  const [page, site] = await Promise.all([getContent("contact"), getContent("site")]);
  const address = `${site.street}, ${site.cityStateZip}`;
  return (
    <>
      <PageIntro heading={page.heading} intro={page.intro} color="bg-sky" />
      <div className="wrap grid gap-16 pt-24 pb-8 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="font-slab text-4xl"><a href={telHref(site.phone)} className="hover:underline">{site.phone}</a></p>
          <p className="mt-2"><a href={`mailto:${site.email}`} className="text-link break-words">{site.email}</a></p>
          <h2 className="mt-9 text-2xl">Address</h2>
          <address className="mt-2 not-italic">{site.street}<br />{site.cityStateZip}</address>
          <p className="mt-2"><a href={directionsHref(address)} className="text-link">{page.directionsLabel}</a></p>
          <h2 className="mt-9 text-2xl">Hours</h2>
          <dl className="mt-2">
            {site.hours.map((h, i) => <div key={i} className="flex flex-wrap gap-x-4"><dt>{h.days}</dt><dd className="font-bold">{h.time}</dd></div>)}
          </dl>
          {page.showMap && (
            <iframe
              title={`Map of ${site.name}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="mt-9 h-72 w-full border-[5px] border-ink"
            />
          )}
        </div>
        <section>
          <h2 className="h-section mb-7">{page.formHeading}</h2>
          <ContactForm buttonLabel={page.buttonLabel} successHeading={page.successHeading} successText={page.successText} phone={site.phone} />
        </section>
      </div>
    </>
  );
}
