import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog/posts";
import { buildSitemapEntries } from "@/lib/sitemap";
import { getTopicCounts } from "@/lib/blog/tags";
import { footerLinks, navLinks, siteUrl, topics } from "@/site.config";

/**
 * /sitemap.xml, prerendered at build time. Public pages come from the same
 * nav/footer lists the UI uses, plus /tags and one page per topic that has a
 * post. CMS routes are never listed. Add other routes that are not in the nav
 * here when they ship.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const tagPaths = getTopicCounts(posts, topics).map(
    (topic) => `/tags/${topic.slug}`,
  );
  return buildSitemapEntries({
    siteUrl,
    staticPaths: [
      ...[...navLinks, ...footerLinks].map((link) => link.href),
      "/tags",
      ...tagPaths,
      "/newsletter",
    ],
    posts,
  });
}
