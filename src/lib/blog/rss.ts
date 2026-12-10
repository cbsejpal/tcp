/**
 * Pure RSS 2.0 builder (no I/O, no Next.js imports). Site-agnostic: channel
 * metadata, URLs, and category labels are all injected. Items carry the post
 * summary only; the full article lives at the permalink.
 */
export type RssPost = {
  slug: string;
  frontmatter: {
    title: string;
    description: string;
    pubDate: string;
    updatedDate?: string;
    tags: readonly string[];
  };
};

export type RssFeedInput = {
  siteUrl: string;
  title: string;
  description: string;
  posts: readonly RssPost[];
  language?: string;
  /** Path of the feed itself, used for the atom:link rel="self". */
  feedPath?: string;
  /** URL prefix for posts. Defaults to "/blog". */
  postBasePath?: string;
  /** Maps a tag slug to its display label. Defaults to the slug. */
  categoryLabel?: (tag: string) => string;
};

const XML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => XML_ESCAPES[char]);
}

/** RFC 822 date at 00:00 UTC for a validated YYYY-MM-DD string. */
export function toRfc822(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toUTCString();
}

export function buildRssFeed({
  siteUrl,
  title,
  description,
  posts,
  language = "en",
  feedPath = "/rss.xml",
  postBasePath = "/blog",
  categoryLabel = (tag) => tag,
}: RssFeedInput): string {
  const toUrl = (pathname: string) => new URL(pathname, siteUrl).toString();

  // Newest first by publish date; pinned status is irrelevant to a feed.
  const sorted = [...posts].sort(
    (a, b) =>
      b.frontmatter.pubDate.localeCompare(a.frontmatter.pubDate) ||
      a.slug.localeCompare(b.slug),
  );

  // Newest post date instead of the build clock keeps the output deterministic.
  const latest = sorted
    .map((post) => post.frontmatter.updatedDate ?? post.frontmatter.pubDate)
    .sort()
    .at(-1);

  const items = sorted.map((post) => {
    const url = escapeXml(toUrl(`${postBasePath}/${post.slug}`));
    const categories = post.frontmatter.tags
      .map((tag) => `<category>${escapeXml(categoryLabel(tag))}</category>`)
      .join("");
    return [
      "<item>",
      `<title>${escapeXml(post.frontmatter.title)}</title>`,
      `<link>${url}</link>`,
      `<guid isPermaLink="true">${url}</guid>`,
      `<pubDate>${toRfc822(post.frontmatter.pubDate)}</pubDate>`,
      `<description>${escapeXml(post.frontmatter.description)}</description>`,
      categories,
      "</item>",
    ].join("");
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "<channel>",
    `<title>${escapeXml(title)}</title>`,
    `<link>${escapeXml(toUrl("/"))}</link>`,
    `<description>${escapeXml(description)}</description>`,
    `<language>${escapeXml(language)}</language>`,
    latest ? `<lastBuildDate>${toRfc822(latest)}</lastBuildDate>` : "",
    `<atom:link href="${escapeXml(toUrl(feedPath))}" rel="self" type="application/rss+xml"/>`,
    ...items,
    "</channel>",
    "</rss>",
    "",
  ].join("\n");
}
