import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/util";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/programs", "/services", "/about", "/tour", "/contact"].map((path) => ({ url: `${siteUrl()}${path}` }));
}
