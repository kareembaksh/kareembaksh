import type { MetadataRoute } from "next";
import { POSTS } from "@/lib/posts";
import { PLATFORM_PAGES } from "@/lib/platforms";
import { SITE } from "@/lib/site";
import { TIPS } from "@/lib/tips";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["", "/services", "/blog", "/book", "/privacy"].map(path => ({ url: SITE.url + path })),
    ...PLATFORM_PAGES.map(p => ({ url: `${SITE.url}/platforms/${p.slug}` })),
    ...TIPS.map(t => ({ url: `${SITE.url}/tips/${t.slug}` })),
    ...POSTS.map(p => ({ url: `${SITE.url}/blog/${p.slug}`, lastModified: p.date })),
  ];
}
