import type { MetadataRoute } from "next";
import { POSTS } from "@/lib/content";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${SITE.url}${SITE.base}${p}`;
  return [...["/", "/features/", "/pricing/", "/about/", "/contact/", "/blog/", "/faq/"].map((p) => ({ url: u(p) })), ...POSTS.map((p) => ({ url: u(`/blog/${p.slug}/`), lastModified: p.date }))];
}
