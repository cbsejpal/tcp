/**
 * Pure topic/tag helpers (no I/O, no Next.js imports). Site-agnostic: the
 * canonical topic list is injected, so another repo can reuse this unchanged.
 */
export type Topic = { slug: string; label: string };

export type TopicCount = Topic & { count: number };

export type TaggablePost = { frontmatter: { tags: readonly string[] } };

/**
 * Topics that have at least one post, most posts first. Ties keep the order of
 * `topics`. A topic with no posts is omitted, so it never gets a public page.
 */
export function getTopicCounts(
  posts: readonly TaggablePost[],
  topics: readonly Topic[],
): TopicCount[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of new Set(post.frontmatter.tags)) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return topics
    .map((topic) => ({ ...topic, count: counts.get(topic.slug) ?? 0 }))
    .filter((topic) => topic.count > 0)
    .sort((a, b) => b.count - a.count);
}

/** Posts carrying `slug`, in the order given. */
export function getPostsByTag<T extends TaggablePost>(
  posts: readonly T[],
  slug: string,
): T[] {
  return posts.filter((post) => post.frontmatter.tags.includes(slug));
}
