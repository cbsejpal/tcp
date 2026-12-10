import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog/posts";
import { buildSitemapEntries } from "@/lib/sitemap";
import { footerLinks, navLinks, siteUrl } from "@/site.config";

/**
 * /sitemap.xml, prerendered at build time. Public pages come from the same
 * nav/footer lists the UI uses; CMS routes are never listed. Add routes that
 * are not in the nav (for example /tags) here when they ship.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemapEntries({
    siteUrl,
    staticPaths: [...navLinks, ...footerLinks].map((link) => link.href),
    posts: getAllPosts(),
  });
}
