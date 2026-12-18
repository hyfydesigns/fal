import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { SmartLink } from "@/components/smart-link";
import { getContent } from "@/lib/content/get";
import { siteUrl } from "@/lib/util";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const site = await getContent("site");
  const [, city, state, zip] = site.cityStateZip.match(/^(.*),\s*([A-Z]{2})\s+([\d-]+)$/) ?? [];
  const business = {
    "@context": "https://schema.org",
    "@type": "ChildCare",
    name: site.name,
    url: siteUrl(),
    logo: site.logo.src && `${siteUrl()}${site.logo.src}`,
    telephone: site.phone,
    email: site.email,
    address: {
      "@type": "PostalAddress", streetAddress: site.street, addressLocality: city, addressRegion: state, postalCode: zip, addressCountry: "US",
    },
    sameAs: site.social.map((s) => s.href).filter(Boolean),
  };
  return (
    <>
      <a href="#main" className="btn fixed top-2 left-2 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
      {site.announcementOn && site.announcement && (
        <p className="bg-ink px-5 py-2 text-center text-base text-white">
          {site.announcementLink ? (
            <SmartLink href={site.announcementLink} className="font-bold underline decoration-sun decoration-2 underline-offset-4">
              {site.announcement}
            </SmartLink>
          ) : site.announcement}
        </p>
      )}
      <Header logo={site.logo} name={site.name} phone={site.phone} nav={site.nav} tourButton={site.tourButton} />
      <main id="main">{children}</main>
      <Footer site={site} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business).replace(/</g, "\\u003c") }} />
    </>
  );
}
