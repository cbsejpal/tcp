/**
 * Content gate: validates every content/blog/*.mdx file, including drafts,
 * against the Zod schema. Exits 1 on any failure so CI can block the merge.
 * Run with: npm run check:content (Node 23.6+ runs .ts natively).
 */
import { getAllPostsIncludingDrafts } from "../src/lib/blog/posts.ts";

function fail(message: string): never {
  console.error(`check:content FAILED\n\n${message}`);
  process.exit(1);
}

let posts;
try {
  // Throws on the first invalid file (bad slug or bad frontmatter).
  posts = getAllPostsIncludingDrafts();
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}

// Cross-file rule: two posts cannot share the same position in a series.
const seen = new Map<string, string>();
const duplicates: string[] = [];
for (const { slug, frontmatter } of posts) {
  if (!frontmatter.series || !frontmatter.seriesOrder) continue;
  const key = `${frontmatter.series}#${frontmatter.seriesOrder}`;
  const other = seen.get(key);
  if (other) {
    duplicates.push(
      `${slug}.mdx and ${other}.mdx both use series "${frontmatter.series}" at seriesOrder ${frontmatter.seriesOrder}`,
    );
  } else {
    seen.set(key, slug);
  }
}
if (duplicates.length > 0) fail(duplicates.join("\n"));

const drafts = posts.filter((post) => post.frontmatter.draft).length;
console.log(
  `check:content OK: ${posts.length} post(s) validated (${drafts} draft).`,
);
