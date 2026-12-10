import { getAllPosts } from "@/lib/blog/posts";
import { buildRssFeed } from "@/lib/blog/rss";
import { brand, getTopicLabel, siteUrl } from "@/site.config";

// Prerendered at build time and served from the CDN: zero SSR compute.
export const dynamic = "force-static";

export function GET(): Response {
  const xml = buildRssFeed({
    siteUrl,
    title: brand.name,
    description: brand.description,
    posts: getAllPosts(),
    categoryLabel: getTopicLabel,
  });
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
