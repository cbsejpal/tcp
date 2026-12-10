import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getPostsByTag, getTopicCounts } from "./tags.ts";

const topics = [
  { slug: "aws", label: "AWS" },
  { slug: "rag", label: "RAG" },
  { slug: "mcp", label: "MCP" },
  { slug: "unused", label: "Unused" },
];

function post(slug: string, tags: string[]) {
  return { slug, frontmatter: { tags } };
}

describe("getTopicCounts", () => {
  it("counts posts per topic and omits topics with no posts", () => {
    const counts = getTopicCounts(
      [post("a", ["aws", "rag"]), post("b", ["aws"])],
      topics,
    );
    assert.deepEqual(counts, [
      { slug: "aws", label: "AWS", count: 2 },
      { slug: "rag", label: "RAG", count: 1 },
    ]);
  });

  it("sorts by count descending and keeps topic order on ties", () => {
    const counts = getTopicCounts(
      [post("a", ["mcp"]), post("b", ["rag"]), post("c", ["rag", "aws"])],
      topics,
    );
    assert.deepEqual(
      counts.map((t) => t.slug),
      ["rag", "aws", "mcp"],
    );
  });

  it("counts a repeated tag on one post once and ignores unknown tags", () => {
    const counts = getTopicCounts([post("a", ["aws", "aws", "nope"])], topics);
    assert.deepEqual(counts, [{ slug: "aws", label: "AWS", count: 1 }]);
  });

  it("returns an empty list when there are no posts", () => {
    assert.deepEqual(getTopicCounts([], topics), []);
  });
});

describe("getPostsByTag", () => {
  const posts = [post("a", ["aws"]), post("b", ["rag"]), post("c", ["aws", "rag"])];

  it("returns matching posts in input order", () => {
    assert.deepEqual(
      getPostsByTag(posts, "aws").map((p) => p.slug),
      ["a", "c"],
    );
  });

  it("returns an empty list for an unused tag", () => {
    assert.deepEqual(getPostsByTag(posts, "mcp"), []);
  });
});
