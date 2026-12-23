import type { MetadataRoute } from "next";
import { POSTS } from "@/lib/posts";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["", "/services", "/blog", "/book", "/privacy"].map(path => ({ url: SITE.url + path })),
    ...POSTS.map(p => ({ url: `${SITE.url}/blog/${p.slug}`, lastModified: p.date })),
  ];
}
