import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildSitemapEntries } from "./sitemap.ts";

const siteUrl = "https://example.com";

describe("buildSitemapEntries", () => {
  it("lists static paths first, without lastModified", () => {
    const entries = buildSitemapEntries({
      siteUrl,
      staticPaths: ["/", "/blog"],
      posts: [],
    });
    assert.deepEqual(entries, [
      { url: "https://example.com/" },
      { url: "https://example.com/blog" },
    ]);
  });

  it("removes duplicate static paths", () => {
    const entries = buildSitemapEntries({
      siteUrl,
      staticPaths: ["/", "/about", "/"],
      posts: [],
    });
    assert.equal(entries.length, 2);
  });

  it("adds posts under /blog using updatedDate, else pubDate", () => {
    const entries = buildSitemapEntries({
      siteUrl,
      staticPaths: [],
      posts: [
        { slug: "one", frontmatter: { pubDate: "2026-01-01" } },
        {
          slug: "two",
          frontmatter: { pubDate: "2026-01-02", updatedDate: "2026-02-03" },
        },
      ],
    });
    assert.deepEqual(entries, [
      { url: "https://example.com/blog/one", lastModified: "2026-01-01" },
      { url: "https://example.com/blog/two", lastModified: "2026-02-03" },
    ]);
  });

  it("honors a custom post base path", () => {
    const entries = buildSitemapEntries({
      siteUrl,
      staticPaths: [],
      postBasePath: "/notes",
      posts: [{ slug: "a", frontmatter: { pubDate: "2026-01-01" } }],
    });
    assert.equal(entries[0].url, "https://example.com/notes/a");
  });

  it("tolerates a trailing slash on siteUrl", () => {
    const entries = buildSitemapEntries({
      siteUrl: "https://example.com/",
      staticPaths: ["/about"],
      posts: [],
    });
    assert.equal(entries[0].url, "https://example.com/about");
  });
});
