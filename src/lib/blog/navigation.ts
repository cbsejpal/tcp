/**
 * Pure post-to-post navigation helpers (no I/O, no Next.js imports).
 * Site-agnostic: works on any list of posts with a slug and a pubDate.
 */
export type NavigablePost = {
  slug: string;
  frontmatter: { pubDate: string };
};

export type AdjacentPosts<T> = {
  /** The post published just before this one, if any. */
  older?: T;
  /** The post published just after this one, if any. */
  newer?: T;
};

/**
 * Finds the chronological neighbors of `slug`. Order is oldest to newest by
 * pubDate (ties broken by slug); the `pinned` flag is deliberately ignored so
 * a pinned post sits at its real place in the timeline.
 */
export function getAdjacentPosts<T extends NavigablePost>(
  posts: readonly T[],
  slug: string,
): AdjacentPosts<T> {
  const chronological = [...posts].sort(
    (a, b) =>
      a.frontmatter.pubDate.localeCompare(b.frontmatter.pubDate) ||
      a.slug.localeCompare(b.slug),
  );
  const index = chronological.findIndex((post) => post.slug === slug);
  if (index === -1) return {};
  return {
    older: chronological[index - 1],
    newer: chronological[index + 1],
  };
}
