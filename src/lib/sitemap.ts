/**
 * Pure sitemap builder (no I/O, no Next.js imports) so it is unit-testable
 * and reusable. The Next.js `sitemap.ts` route supplies posts and config.
 */
export type SitemapPost = {
  slug: string;
  frontmatter: { pubDate: string; updatedDate?: string };
};

export type SitemapEntry = {
  url: string;
  /** ISO date (YYYY-MM-DD). Omitted for pages with no meaningful date. */
  lastModified?: string;
};

export type SitemapInput = {
  siteUrl: string;
  /** Site paths such as "/" or "/about". Duplicates are removed. */
  staticPaths: readonly string[];
  posts: readonly SitemapPost[];
  /** URL prefix for posts. Defaults to "/blog". */
  postBasePath?: string;
};

export function buildSitemapEntries({
  siteUrl,
  staticPaths,
  posts,
  postBasePath = "/blog",
}: SitemapInput): SitemapEntry[] {
  const toUrl = (pathname: string) => new URL(pathname, siteUrl).toString();

  const staticEntries = [...new Set(staticPaths)].map((pathname) => ({
    url: toUrl(pathname),
  }));

  const postEntries = posts.map((post) => ({
    url: toUrl(`${postBasePath}/${post.slug}`),
    lastModified: post.frontmatter.updatedDate ?? post.frontmatter.pubDate,
  }));

  return [...staticEntries, ...postEntries];
}
