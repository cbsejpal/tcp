import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildBlogPostingJsonLd,
  getPostUrl,
  serializeJsonLd,
} from "./structured-data.ts";

const siteUrl = "https://example.test";

function post(frontmatter: Partial<{
  updatedDate: string;
  coverImage: string;
  title: string;
}> = {}) {
  return {
    slug: "my-post",
    frontmatter: {
      title: "A specific long-tail title",
      description: "A description that is long enough to be realistic.",
      pubDate: "2026-12-03",
      tags: ["aws", "rag"],
      ...frontmatter,
    },
  };
}

describe("getPostUrl", () => {
  it("builds an absolute URL under /blog", () => {
    assert.equal(getPostUrl(siteUrl, "my-post"), "https://example.test/blog/my-post");
  });

  it("tolerates a trailing slash on the site URL", () => {
    assert.equal(
      getPostUrl("https://example.test/", "my-post"),
      "https://example.test/blog/my-post",
    );
  });
});

describe("buildBlogPostingJsonLd", () => {
  it("builds a BlogPosting whose url and @id are the post URL", () => {
    const json = buildBlogPostingJsonLd({ siteUrl, brandName: "Brand", post: post() });
    assert.equal(json["@context"], "https://schema.org");
    assert.equal(json["@type"], "BlogPosting");
    assert.equal(json.headline, "A specific long-tail title");
    assert.equal(json.url, "https://example.test/blog/my-post");
    assert.equal(json.mainEntityOfPage["@id"], json.url);
    assert.deepEqual(json.author, {
      "@type": "Organization",
      name: "Brand",
      url: "https://example.test/",
    });
    assert.deepEqual(json.publisher, json.author);
  });

  it("falls back dateModified to pubDate and uses updatedDate when set", () => {
    const unchanged = buildBlogPostingJsonLd({ siteUrl, brandName: "B", post: post() });
    assert.equal(unchanged.datePublished, "2026-12-03");
    assert.equal(unchanged.dateModified, "2026-12-03");
    const updated = buildBlogPostingJsonLd({
      siteUrl,
      brandName: "B",
      post: post({ updatedDate: "2026-12-10" }),
    });
    assert.equal(updated.datePublished, "2026-12-03");
    assert.equal(updated.dateModified, "2026-12-10");
  });

  it("maps tags to topic labels as keywords", () => {
    const json = buildBlogPostingJsonLd({
      siteUrl,
      brandName: "B",
      post: post(),
      topicLabel: (tag) => tag.toUpperCase(),
    });
    assert.equal(json.keywords, "AWS, RAG");
  });

  it("includes an absolute image only when coverImage is set", () => {
    const without = buildBlogPostingJsonLd({ siteUrl, brandName: "B", post: post() });
    assert.equal("image" in without, false);
    const withCover = buildBlogPostingJsonLd({
      siteUrl,
      brandName: "B",
      post: post({ coverImage: "/images/blog/my-post/cover.png" }),
    });
    assert.equal(
      (withCover as { image?: string }).image,
      "https://example.test/images/blog/my-post/cover.png",
    );
  });
});

describe("serializeJsonLd", () => {
  it("escapes characters that could break out of a script tag", () => {
    const out = serializeJsonLd({ headline: "</script><b>&\u2028x" });
    assert.equal(out.includes("<"), false);
    assert.equal(out.includes(">"), false);
    assert.equal(out.includes("&"), false);
    assert.equal(out.includes("\u2028"), false);
  });

  it("round-trips to the original data", () => {
    const data = { headline: "</script><b>&", n: 1 };
    assert.deepEqual(JSON.parse(serializeJsonLd(data)), data);
  });
});
