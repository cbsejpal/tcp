import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, it } from "node:test";
import {
  calculateReadingTime,
  createPostLoader,
  extractHeadings,
} from "./posts.ts";
import { createPostSchema } from "./schema.ts";

const schema = createPostSchema(["aws", "applied-ai"]);

const validFrontmatter = {
  title: "A valid post title",
  description: "A description that is comfortably longer than forty characters.",
  pubDate: "2026-01-10",
  tags: ["aws"],
};

describe("calculateReadingTime", () => {
  it("returns at least 1 minute for tiny content", () => {
    assert.equal(calculateReadingTime("hello"), 1);
  });

  it("rounds up at 200 words per minute", () => {
    assert.equal(calculateReadingTime("word ".repeat(200)), 1);
    assert.equal(calculateReadingTime("word ".repeat(201)), 2);
  });

  it("ignores fenced code blocks and link URLs", () => {
    const code = "```bash\n" + "aws s3 ls\n".repeat(500) + "```";
    assert.equal(calculateReadingTime(`Short intro.\n\n${code}`), 1);
    const url = `[docs](https://example.com/${"x".repeat(5000)})`;
    assert.equal(calculateReadingTime(url), 1);
  });
});

describe("extractHeadings", () => {
  it("collects H2 and H3 only, with slugified ids", () => {
    const md = "# Title\n## First Part\n### Sub *Item*\n#### Too deep\n";
    assert.deepEqual(extractHeadings(md), [
      { id: "first-part", text: "First Part", depth: 2 },
      { id: "sub-item", text: "Sub Item", depth: 3 },
    ]);
  });

  it("skips headings inside fenced code", () => {
    const md = "## Real\n```sh\n## not a heading\n```\n## Also Real\n";
    assert.deepEqual(
      extractHeadings(md).map((h) => h.text),
      ["Real", "Also Real"],
    );
  });

  it("suffixes duplicate heading ids like github-slugger", () => {
    const ids = extractHeadings("## Setup\n## Setup\n## Setup\n").map((h) => h.id);
    assert.deepEqual(ids, ["setup", "setup-1", "setup-2"]);
  });
});

describe("createPostSchema", () => {
  it("accepts valid frontmatter and defaults the booleans", () => {
    const parsed = schema.parse(validFrontmatter);
    assert.equal(parsed.draft, false);
    assert.equal(parsed.pinned, false);
  });

  it("normalizes a YAML Date to an ISO date string", () => {
    const parsed = schema.parse({ ...validFrontmatter, pubDate: new Date("2026-03-04") });
    assert.equal(parsed.pubDate, "2026-03-04");
  });

  it("rejects unknown keys, unknown tags, and an empty tag list", () => {
    assert.equal(schema.safeParse({ ...validFrontmatter, extra: 1 }).success, false);
    assert.equal(schema.safeParse({ ...validFrontmatter, tags: ["nope"] }).success, false);
    assert.equal(schema.safeParse({ ...validFrontmatter, tags: [] }).success, false);
  });

  it("enforces the cross-field refinements", () => {
    const bad = [
      { coverImage: "/images/a.png" }, // missing coverAlt
      { seriesOrder: 1 }, // missing series
      { updatedDate: "2026-01-01" }, // before pubDate
    ];
    for (const extra of bad) {
      assert.equal(
        schema.safeParse({ ...validFrontmatter, ...extra }).success,
        false,
        JSON.stringify(extra),
      );
    }
  });
});

describe("createPostLoader", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tcp-posts-"));
  after(() => fs.rmSync(dir, { recursive: true, force: true }));

  function write(name: string, fm: Record<string, unknown>, body = "## Hi\nBody.") {
    const yaml = Object.entries(fm)
      .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
      .join("\n");
    fs.writeFileSync(path.join(dir, name), `---\n${yaml}\n---\n${body}\n`);
  }

  write("older.mdx", { ...validFrontmatter, pubDate: "2026-01-01" });
  write("newer.mdx", { ...validFrontmatter, pubDate: "2026-02-01" });
  write("pinned-old.mdx", { ...validFrontmatter, pubDate: "2025-01-01", pinned: true });
  write("secret-draft.mdx", { ...validFrontmatter, draft: true });
  write("part-two.mdx", { ...validFrontmatter, series: "s", seriesOrder: 2 });
  write("part-one.mdx", { ...validFrontmatter, series: "s", seriesOrder: 1 });
  fs.writeFileSync(path.join(dir, "notes.txt"), "ignored");

  it("sorts pinned first, then newest, and hides drafts in production", () => {
    const { getAllPosts } = createPostLoader({
      contentDir: dir,
      schema,
      includeDrafts: false,
    });
    const slugs = getAllPosts().map((p) => p.slug);
    assert.equal(slugs[0], "pinned-old");
    assert.ok(!slugs.includes("secret-draft"));
    assert.ok(slugs.indexOf("newer") < slugs.indexOf("older"));
  });

  it("includes drafts when asked, and getPostBySlug respects the policy", () => {
    const withDrafts = createPostLoader({ contentDir: dir, schema, includeDrafts: true });
    const withoutDrafts = createPostLoader({ contentDir: dir, schema, includeDrafts: false });
    assert.ok(withDrafts.getPostBySlug("secret-draft"));
    assert.equal(withoutDrafts.getPostBySlug("secret-draft"), undefined);
  });

  it("orders a series by seriesOrder", () => {
    const { getSeriesPosts } = createPostLoader({
      contentDir: dir,
      schema,
      includeDrafts: false,
    });
    assert.deepEqual(
      getSeriesPosts("s").map((p) => p.slug),
      ["part-one", "part-two"],
    );
  });

  it("returns no posts when the content directory is missing", () => {
    const { getAllPosts } = createPostLoader({
      contentDir: path.join(dir, "missing"),
      schema,
    });
    assert.deepEqual(getAllPosts(), []);
  });

  it("throws a file-named error for invalid frontmatter or a bad slug", () => {
    const bad = fs.mkdtempSync(path.join(os.tmpdir(), "tcp-bad-"));
    try {
      fs.writeFileSync(path.join(bad, "broken.mdx"), "---\ntitle: x\n---\nBody\n");
      assert.throws(
        () => createPostLoader({ contentDir: bad, schema }).getAllPosts(),
        /Invalid frontmatter in broken\.mdx/,
      );
      fs.rmSync(path.join(bad, "broken.mdx"));
      fs.writeFileSync(path.join(bad, "Bad_Slug.mdx"), "---\n---\n");
      assert.throws(
        () => createPostLoader({ contentDir: bad, schema }).getAllPosts(),
        /kebab-case slug/,
      );
    } finally {
      fs.rmSync(bad, { recursive: true, force: true });
    }
  });
});
