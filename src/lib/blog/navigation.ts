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

export type RelatablePost = {
  slug: string;
  frontmatter: { pubDate: string; tags: readonly string[] };
};

/**
 * Ranks related posts by how many tags they share with `current` (most first),
 * then newest pubDate, then slug. Excludes `current` and any post with no
 * shared tag. Series are not scored: SeriesNav already links them.
 */
export function getRelatedPosts<T extends RelatablePost>(
  posts: readonly T[],
  current: { slug: string; frontmatter: { tags: readonly string[] } },
  limit = 3,
): T[] {
  const maxItems = Math.max(0, Math.floor(limit));
  const currentTags = new Set(current.frontmatter.tags);
  if (maxItems === 0 || currentTags.size === 0) return [];

  const scored: Array<{ post: T; shared: number }> = [];
  for (const candidate of posts) {
    if (candidate.slug === current.slug) continue;
    let shared = 0;
    for (const tag of new Set(candidate.frontmatter.tags)) {
      if (currentTags.has(tag)) shared += 1;
    }
    if (shared > 0) scored.push({ post: candidate, shared });
  }

  return scored
    .sort(
      (a, b) =>
        b.shared - a.shared ||
        b.post.frontmatter.pubDate.localeCompare(a.post.frontmatter.pubDate) ||
        a.post.slug.localeCompare(b.post.slug),
    )
    .slice(0, maxItems)
    .map(({ post }) => post);
}
