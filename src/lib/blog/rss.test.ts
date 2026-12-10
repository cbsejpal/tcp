import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildRssFeed, escapeXml, toRfc822, type RssPost } from "./rss.ts";

const base = {
  siteUrl: "https://example.com",
  title: "Example Feed",
  description: "An example feed.",
};

function post(
  slug: string,
  pubDate: string,
  extra: Partial<RssPost["frontmatter"]> = {},
): RssPost {
  return {
    slug,
    frontmatter: {
      title: `Title ${slug}`,
      description: `Description ${slug}`,
      pubDate,
      tags: ["aws"],
      ...extra,
    },
  };
}

describe("escapeXml", () => {
  it("escapes the five XML special characters", () => {
    assert.equal(
      escapeXml(`<a href="x">Tom & 'Jerry'</a>`),
      "&lt;a href=&quot;x&quot;&gt;Tom &amp; &apos;Jerry&apos;&lt;/a&gt;",
    );
  });
});

describe("toRfc822", () => {
  it("formats a date at 00:00 UTC", () => {
    assert.equal(toRfc822("2026-12-05"), "Sat, 05 Dec 2026 00:00:00 GMT");
  });
});

describe("buildRssFeed", () => {
  it("builds channel metadata and a self link", () => {
    const xml = buildRssFeed({ ...base, posts: [] });
    assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
    assert.match(xml, /<rss version="2.0" xmlns:atom=/);
    assert.match(xml, /<title>Example Feed<\/title>/);
    assert.match(xml, /<link>https:\/\/example\.com\/<\/link>/);
    assert.match(
      xml,
      /<atom:link href="https:\/\/example\.com\/rss\.xml" rel="self" type="application\/rss\+xml"\/>/,
    );
  });

  it("omits lastBuildDate and items for an empty feed", () => {
    const xml = buildRssFeed({ ...base, posts: [] });
    assert.doesNotMatch(xml, /<lastBuildDate>/);
    assert.doesNotMatch(xml, /<item>/);
  });

  it("sorts items newest first, ties broken by slug", () => {
    const xml = buildRssFeed({
      ...base,
      posts: [
        post("old", "2026-01-01"),
        post("b-same", "2026-03-01"),
        post("a-same", "2026-03-01"),
      ],
    });
    const order = [...xml.matchAll(/blog\/([a-z-]+)<\/link>/g)].map((m) => m[1]);
    assert.deepEqual(order, ["a-same", "b-same", "old"]);
  });

  it("uses the permalink as guid and the title and summary as text", () => {
    const xml = buildRssFeed({ ...base, posts: [post("one", "2026-02-03")] });
    assert.match(
      xml,
      /<guid isPermaLink="true">https:\/\/example\.com\/blog\/one<\/guid>/,
    );
    assert.match(xml, /<title>Title one<\/title>/);
    assert.match(xml, /<description>Description one<\/description>/);
    assert.match(xml, /<pubDate>Tue, 03 Feb 2026 00:00:00 GMT<\/pubDate>/);
  });

  it("escapes post text and maps categories through categoryLabel", () => {
    const xml = buildRssFeed({
      ...base,
      categoryLabel: (tag) => (tag === "applied-ai" ? "Applied AI & More" : tag),
      posts: [
        post("one", "2026-02-03", {
          title: "Cats & <Dogs>",
          tags: ["applied-ai", "aws"],
        }),
      ],
    });
    assert.match(xml, /<title>Cats &amp; &lt;Dogs&gt;<\/title>/);
    assert.match(xml, /<category>Applied AI &amp; More<\/category>/);
    assert.match(xml, /<category>aws<\/category>/);
  });

  it("sets lastBuildDate from the newest updatedDate or pubDate", () => {
    const xml = buildRssFeed({
      ...base,
      posts: [
        post("one", "2026-01-01", { updatedDate: "2026-06-15" }),
        post("two", "2026-03-01"),
      ],
    });
    assert.match(
      xml,
      /<lastBuildDate>Mon, 15 Jun 2026 00:00:00 GMT<\/lastBuildDate>/,
    );
  });
});
