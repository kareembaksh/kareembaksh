import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/services", "/book", "/privacy"].map(path => ({ url: SITE.url + path }));
}
