import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getAdjacentPosts, getRelatedPosts } from "./navigation.ts";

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

describe("getRelatedPosts", () => {
  function tagged(slug: string, pubDate: string, tags: string[]) {
    return { slug, frontmatter: { pubDate, tags } };
  }
  const current = tagged("current", "2026-06-01", ["aws", "rag", "mcp"]);
  const slugs = (list: { slug: string }[]) => list.map((p) => p.slug);

  it("ranks by shared tag count, then newest, then slug", () => {
    const posts = [
      current,
      tagged("one-old", "2026-01-01", ["aws"]),
      tagged("two", "2026-02-01", ["aws", "rag"]),
      tagged("one-new", "2026-05-01", ["mcp"]),
      tagged("one-new-b", "2026-05-01", ["aws"]),
    ];
    assert.deepEqual(slugs(getRelatedPosts(posts, current)), [
      "two",
      "one-new",
      "one-new-b",
    ]);
  });

  it("excludes the current post and posts with no shared tag", () => {
    const posts = [current, tagged("other", "2026-01-01", ["python"])];
    assert.deepEqual(getRelatedPosts(posts, current), []);
  });

  it("limits results, defaulting to 3", () => {
    const posts = ["a", "b", "c", "d"].map((s) =>
      tagged(s, "2026-01-01", ["aws"]),
    );
    assert.equal(getRelatedPosts(posts, current).length, 3);
    assert.equal(getRelatedPosts(posts, current, 2).length, 2);
    assert.deepEqual(getRelatedPosts(posts, current, 0), []);
  });

  it("counts a repeated tag once and handles a current post with no tags", () => {
    const dup = tagged("dup", "2026-01-01", ["aws", "aws", "aws"]);
    const real = tagged("real", "2026-01-01", ["aws", "rag"]);
    assert.deepEqual(slugs(getRelatedPosts([dup, real], current)), ["real", "dup"]);
    assert.deepEqual(
      getRelatedPosts([real], { slug: "x", frontmatter: { tags: [] } }),
      [],
    );
  });
});
