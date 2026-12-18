import { PageIntro } from "@/components/sections";
import { TourForm } from "@/components/tour-form";
import { getContent } from "@/lib/content/get";
import { hasDatabase } from "@/lib/db";
import { pageMetadata } from "@/lib/metadata";
import { houstonToday } from "@/lib/tours/slots";
import { getOpenDays } from "@/lib/tours/store";

export const dynamic = "force-dynamic"; // open times change with every booking
export const generateMetadata = () => pageMetadata("tour", "/tour");

export default async function TourPage() {
  const [page, site, programs, days] = await Promise.all([
    getContent("tour"), getContent("site"), getContent("programs"), hasDatabase() ? getOpenDays() : [],
  ]);
  return (
    <>
      <PageIntro heading={page.heading} intro={page.intro} color="bg-sun" />
      <div className="wrap grid items-start gap-16 pt-24 pb-8 lg:grid-cols-[1.7fr_1fr]">
        <TourForm
          days={days}
          today={houstonToday()}
          programs={programs.items.map((p) => p.title)}
          phone={site.phone}
          text={{
            button: page.buttonLabel, successHeading: page.successHeading,
            successText: page.successText, unavailable: page.unavailableText,
          }}
        />
        <aside>
          <h2 className="text-2xl">{page.expectHeading}</h2>
          <ul className="mt-5 space-y-5">
            {page.expect.map((e, i) => (
              <li key={i} className="border-t-[5px] border-ink pt-3"><p className="font-bold">{e.title}</p><p>{e.text}</p></li>
            ))}
          </ul>
          <address className="mt-8 border-t-[5px] border-ink pt-3 not-italic">
            <span className="font-bold">Where to find us</span><br />{site.street}<br />{site.cityStateZip}
          </address>
        </aside>
      </div>
    </>
  );
}
