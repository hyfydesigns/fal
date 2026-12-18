import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/util";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/admin" }, sitemap: `${siteUrl()}/sitemap.xml` };
}
