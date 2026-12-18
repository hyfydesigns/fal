import type { Metadata } from "next";
import { getContent } from "@/lib/content/get";

type Page = "home" | "programs" | "services" | "about" | "tour" | "contact";

export async function pageMetadata(key: Page, path: string): Promise<Metadata> {
  const [page, site] = await Promise.all([getContent(key), getContent("site")]);
  const title = page.seoTitle || `${page.heading} | ${site.name}`;
  const description = page.seoDescription || page.intro;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title, description, url: path, siteName: site.name, type: "website", locale: "en_US",
      images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: site.name }],
    },
  };
}
