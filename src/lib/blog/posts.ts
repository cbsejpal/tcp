import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import { postSchema, type PostFrontmatter } from "./schema.ts";

/**
 * Filesystem post loader (the repository layer for content/blog/*.mdx).
 * Site-agnostic: contentDir, schema, and draft policy are injectable.
 */

export type Heading = { id: string; text: string; depth: 2 | 3 };

export type Post = {
  slug: string;
  frontmatter: PostFrontmatter;
  /** MDX body without the frontmatter block. */
  content: string;
  readingTimeMinutes: number;
  headings: Heading[];
};

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const WORDS_PER_MINUTE = 200;

/**
 * Estimates reading time from prose only. Fenced code blocks are skipped
 * (readers skim them), link URLs and markdown punctuation are not words.
 */
export function calculateReadingTime(content: string): number {
  const prose = content
    .replace(/^\s*(`{3,}|~{3,})[\s\S]*?^\s*\1[^\n]*$/gm, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`#>*_~|]|^\s*[-+]\s|^\s*\d+\.\s/gm, " ");
  const words = prose.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/** Approximates rehype-slug (github-slugger) for the heading text we allow. */
function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s/g, "-");
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .trim();
}

export function extractHeadings(content: string): Heading[] {
  const headings: Heading[] = [];
  const seen = new Map<string, number>();
  let fence: string | null = null;

  for (const line of content.split("\n")) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (fence === null) fence = marker;
      else if (fence === marker) fence = null;
      continue;
    }
    if (fence !== null) continue;

    const match = line.match(/^(#{2,3})\s+(.+?)\s*#*\s*$/);
    if (!match) continue;

    const text = stripInlineMarkdown(match[2]);
    const base = slugifyHeading(text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    headings.push({
      id: count === 0 ? base : `${base}-${count}`,
      text,
      depth: match[1].length as 2 | 3,
    });
  }
  return headings;
}

export type PostLoaderOptions = {
  contentDir?: string;
  schema?: z.ZodType<PostFrontmatter, unknown>;
  /** Defaults to true outside production builds. */
  includeDrafts?: boolean;
};

export function createPostLoader(options: PostLoaderOptions = {}) {
  const contentDir =
    options.contentDir ?? path.join(process.cwd(), "content", "blog");
  const schema = options.schema ?? postSchema;
  const includeDrafts =
    options.includeDrafts ?? process.env.NODE_ENV !== "production";

  function loadFile(fileName: string): Post {
    const slug = fileName.replace(/\.mdx$/, "");
    if (!SLUG_PATTERN.test(slug)) {
      throw new Error(
        `${fileName}: filename must be a lowercase kebab-case slug (letters, digits, hyphens).`,
      );
    }
    const raw = fs.readFileSync(
      path.join(/* turbopackIgnore: true */ contentDir, fileName),
      "utf8",
    );
    const { data, content } = matter(raw);
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      throw new Error(
        `Invalid frontmatter in ${fileName}:\n${z.prettifyError(parsed.error)}`,
      );
    }
    return {
      slug,
      frontmatter: parsed.data,
      content,
      readingTimeMinutes: calculateReadingTime(content),
      headings: extractHeadings(content),
    };
  }

  /** Every post including drafts. Used by check:content to validate all files. */
  function getAllPostsIncludingDrafts(): Post[] {
    // Build-time only reads; the ignore hints stop Turbopack tracing the whole repo.
    if (!fs.existsSync(/* turbopackIgnore: true */ contentDir)) return [];
    return fs
      .readdirSync(/* turbopackIgnore: true */ contentDir)
      .filter((name) => name.endsWith(".mdx"))
      .map(loadFile);
  }

  /** Published posts (plus drafts when includeDrafts), pinned first, then newest. */
  function getAllPosts(): Post[] {
    return getAllPostsIncludingDrafts()
      .filter((post) => includeDrafts || !post.frontmatter.draft)
      .sort(
        (a, b) =>
          Number(b.frontmatter.pinned) - Number(a.frontmatter.pinned) ||
          b.frontmatter.pubDate.localeCompare(a.frontmatter.pubDate) ||
          a.slug.localeCompare(b.slug),
      );
  }

  function getPostBySlug(slug: string): Post | undefined {
    return getAllPosts().find((post) => post.slug === slug);
  }

  /** Published posts in a series, ordered by seriesOrder then pubDate. */
  function getSeriesPosts(series: string): Post[] {
    return getAllPosts()
      .filter((post) => post.frontmatter.series === series)
      .sort(
        (a, b) =>
          (a.frontmatter.seriesOrder ?? Number.MAX_SAFE_INTEGER) -
            (b.frontmatter.seriesOrder ?? Number.MAX_SAFE_INTEGER) ||
          a.frontmatter.pubDate.localeCompare(b.frontmatter.pubDate) ||
          a.slug.localeCompare(b.slug),
      );
  }

  return {
    getAllPosts,
    getAllPostsIncludingDrafts,
    getPostBySlug,
    getSeriesPosts,
  };
}

export const {
  getAllPosts,
  getAllPostsIncludingDrafts,
  getPostBySlug,
  getSeriesPosts,
} = createPostLoader();
