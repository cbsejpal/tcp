import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getAdjacentPosts } from "./navigation.ts";

function post(slug: string, pubDate: string, extra: object = {}) {
  return { slug, frontmatter: { pubDate, ...extra } };
}

describe("getAdjacentPosts", () => {
  const posts = [
    post("middle", "2026-02-01"),
    post("newest", "2026-03-01"),
    post("oldest", "2026-01-01"),
  ];

  it("returns both neighbors for a post in the middle", () => {
    const { older, newer } = getAdjacentPosts(posts, "middle");
    assert.equal(older?.slug, "oldest");
    assert.equal(newer?.slug, "newest");
  });

  it("has no older neighbor for the oldest post", () => {
    const { older, newer } = getAdjacentPosts(posts, "oldest");
    assert.equal(older, undefined);
    assert.equal(newer?.slug, "middle");
  });

  it("has no newer neighbor for the newest post", () => {
    const { older, newer } = getAdjacentPosts(posts, "newest");
    assert.equal(older?.slug, "middle");
    assert.equal(newer, undefined);
  });

  it("returns no neighbors for a single post or an unknown slug", () => {
    for (const result of [
      getAdjacentPosts([post("only", "2026-01-01")], "only"),
      getAdjacentPosts(posts, "missing"),
    ]) {
      assert.equal(result.older, undefined);
      assert.equal(result.newer, undefined);
    }
  });

  it("breaks pubDate ties by slug", () => {
    const tied = [post("b", "2026-01-01"), post("a", "2026-01-01")];
    assert.equal(getAdjacentPosts(tied, "a").newer?.slug, "b");
    assert.equal(getAdjacentPosts(tied, "b").older?.slug, "a");
  });

  it("ignores the pinned flag and does not mutate the input", () => {
    const input = [
      post("pinned-old", "2026-01-01", { pinned: true }),
      post("recent", "2026-05-01"),
    ];
    const snapshot = input.map((p) => p.slug);
    assert.equal(getAdjacentPosts(input, "pinned-old").newer?.slug, "recent");
    assert.equal(getAdjacentPosts(input, "recent").older?.slug, "pinned-old");
    assert.deepEqual(input.map((p) => p.slug), snapshot);
  });
});
